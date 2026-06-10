import { firebaseConfig } from './firebaseConfig'

const workspaceUrl = `${firebaseConfig.databaseURL}/cropPlanner/workspace.json`
const snapshotsUrl = `${firebaseConfig.databaseURL}/cropPlanner/snapshots.json`

async function requestJson(url, options = {}) {
  const response = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
    },
    ...options,
  })

  if (!response.ok) {
    throw new Error(`Firebase request failed with status ${response.status}.`)
  }

  return response.json()
}

export async function fetchWorkspace() {
  return requestJson(workspaceUrl)
}

export async function saveWorkspace(workspace) {
  return requestJson(workspaceUrl, {
    method: 'PUT',
    body: JSON.stringify({
      ...workspace,
      updatedAt: new Date().toISOString(),
    }),
  })
}

export async function saveSnapshot(snapshot) {
  return requestJson(snapshotsUrl, {
    method: 'POST',
    body: JSON.stringify({
      ...snapshot,
      createdAt: new Date().toISOString(),
    }),
  })
}
