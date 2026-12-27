import { dataRepo } from '@/shared/config'

export interface FileChange {
  path: string
  content: string
}

const api = 'https://api.github.com'

async function gh<T>(token: string, path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${api}${path}`, {
    ...init,
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${token}`,
      'X-GitHub-Api-Version': '2022-11-28',
      ...(init?.body ? { 'Content-Type': 'application/json' } : {}),
    },
  })
  if (!res.ok) {
    const detail = await res.text().catch(() => '')
    throw new Error(`GitHub ${res.status} on ${path}: ${detail.slice(0, 200)}`)
  }
  return res.json() as Promise<T>
}

/**
 * Commits several files as ONE commit via the Git Data API
 * (so a save triggers a single Pages deploy).
 * Needs a fine-grained token with "Contents: read and write" on this repo only.
 */
export async function commitFiles(token: string, message: string, files: FileChange[]) {
  const { owner, repo, branch } = dataRepo
  const base = `/repos/${owner}/${repo}`

  const ref = await gh<{ object: { sha: string } }>(token, `${base}/git/ref/heads/${branch}`)
  const parent = await gh<{ tree: { sha: string } }>(token, `${base}/git/commits/${ref.object.sha}`)
  const tree = await gh<{ sha: string }>(token, `${base}/git/trees`, {
    method: 'POST',
    body: JSON.stringify({
      base_tree: parent.tree.sha,
      tree: files.map((f) => ({ path: f.path, mode: '100644', type: 'blob', content: f.content })),
    }),
  })
  const commit = await gh<{ sha: string; html_url: string }>(token, `${base}/git/commits`, {
    method: 'POST',
    body: JSON.stringify({ message, tree: tree.sha, parents: [ref.object.sha] }),
  })
  await gh(token, `${base}/git/refs/heads/${branch}`, {
    method: 'PATCH',
    body: JSON.stringify({ sha: commit.sha }),
  })
  return commit
}
