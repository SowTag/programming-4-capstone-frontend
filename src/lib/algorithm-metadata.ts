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
      'Calculates the distance between two points based on a grid-like path (similar to cars navigating city blocks). Only supports up, down, left, right motions, all with a distance of 1.',
  },
}

export const executionEngineMetadata: Record<
  string,
  AlgorithmMetadataEntry | undefined
> = {
  node: {
    title: 'Node.js native',
    description:
      'Runs pathfinding in a native Node.js worker thread using the worker pool.',
  },
}

export const pathfindingMetadata: Record<
  string,
  AlgorithmMetadataEntry | undefined
> = {
  a_star: {
    title: 'A* Search',
    description:
      'A highly efficient and smart pathfinding algorithm that uses heuristics to quickly find the shortest path.',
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
