function getColor(percent: number | string, darker: boolean): string {
  const value = Number(percent)
  if (Number.isNaN(value)) {
    return darker ? 'var(--muted)' : 'var(--uptime-unknown-bar)'
  }
  if (value >= 99.9) {
    return darker ? 'var(--uptime-good-text)' : 'var(--uptime-good-bar)'
  } else if (value >= 99) {
    return darker ? 'var(--uptime-ok-text)' : 'var(--uptime-ok-bar)'
  } else if (value >= 95) {
    return darker ? 'var(--uptime-warn-text)' : 'var(--uptime-warn-bar)'
  } else {
    return darker ? 'var(--uptime-bad-text)' : 'var(--uptime-bad-bar)'
  }
}

export { getColor }
