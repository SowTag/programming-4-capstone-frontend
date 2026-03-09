export type AlgorithmMetadataEntry = {
  title: string
  description: string
}

export const distanceModeMetadata: Record<
  string,
  AlgorithmMetadataEntry | undefined
> = {
  taxicab: {
    title: 'Taxicab',
    description:
      'Calculates distance based on a grid-like path (similar to cars navigating city blocks). Only supports orthogonal movements.',
  },
  chebyshev: {
    title: 'Chebyshev',
    description:
      'Calculates distance assuming movements in any of 8 directions (including diagonals) cost the same.',
  },
  euclidean: {
    title: 'Euclidean',
    description:
      'Calculates the straight-line distance between two points.',
  },
  octile: {
    title: 'Octile',
    description:
      'Similar to Chebyshev, but diagonal movements cost slightly more than orthogonal movements.',
  },
}

export const executionEngineMetadata: Record<
  string,
  AlgorithmMetadataEntry | undefined
> = {
  nodejs: {
    title: 'Node.js native',
    description:
      'Runs pathfinding in a native Node.js worker thread using the worker pool.',
  },
}

export const pathfindingMetadata: Record<
  string,
  AlgorithmMetadataEntry | undefined
> = {
  astar: {
    title: 'A* search',
    description:
      'A highly efficient and smart pathfinding algorithm that uses heuristics to quickly find the shortest path.',
  },
  dijkstra: {
    title: 'Dijkstra',
    description:
      'Finds the shortest path between nodes by exploring all possible paths equally, without heuristics.',
  },
}

export const allAlgorithmMetadata: Record<
  string,
  Record<string, AlgorithmMetadataEntry | undefined> | undefined
> = {
  distanceMode: distanceModeMetadata,
  executionEngine: executionEngineMetadata,
  pathfinding: pathfindingMetadata,
}

export function getAlgorithmInfo(
  category: string,
  key: string,
): AlgorithmMetadataEntry {
  const categoryMetadata = allAlgorithmMetadata[category]

  if (!categoryMetadata) {
    return { title: key, description: 'Unknown algorithm category.' }
  }

  const entry = categoryMetadata[key]

  if (!entry) {
    return { title: key, description: 'Unknown algorithm type.' }
  }

  return entry
}
