export type DiffKind = 'equal' | 'add' | 'remove'

export interface DiffLine {
  kind: DiffKind
  text: string
  leftNo?: number
  rightNo?: number
}

/** 基于 LCS 的行级 diff */
export function diffLines(leftRaw: string, rightRaw: string): DiffLine[] {
  const left = leftRaw.replace(/\r\n/g, '\n').split('\n')
  const right = rightRaw.replace(/\r\n/g, '\n').split('\n')
  const n = left.length
  const m = right.length

  const dp: number[][] = Array.from({ length: n + 1 }, () => Array(m + 1).fill(0))
  for (let i = n - 1; i >= 0; i -= 1) {
    for (let j = m - 1; j >= 0; j -= 1) {
      dp[i]![j] =
        left[i] === right[j] ? (dp[i + 1]![j + 1]! + 1) : Math.max(dp[i + 1]![j]!, dp[i]![j + 1]!)
    }
  }

  const result: DiffLine[] = []
  let i = 0
  let j = 0
  let leftNo = 1
  let rightNo = 1

  while (i < n && j < m) {
    if (left[i] === right[j]) {
      result.push({ kind: 'equal', text: left[i]!, leftNo: leftNo++, rightNo: rightNo++ })
      i += 1
      j += 1
    } else if (dp[i + 1]![j]! >= dp[i]![j + 1]!) {
      result.push({ kind: 'remove', text: left[i]!, leftNo: leftNo++ })
      i += 1
    } else {
      result.push({ kind: 'add', text: right[j]!, rightNo: rightNo++ })
      j += 1
    }
  }
  while (i < n) {
    result.push({ kind: 'remove', text: left[i++]!, leftNo: leftNo++ })
  }
  while (j < m) {
    result.push({ kind: 'add', text: right[j++]!, rightNo: rightNo++ })
  }
  return result
}

export function summarizeDiff(lines: DiffLine[]): { add: number; remove: number; equal: number } {
  return lines.reduce(
    (acc, line) => {
      acc[line.kind] += 1
      return acc
    },
    { add: 0, remove: 0, equal: 0 },
  )
}
