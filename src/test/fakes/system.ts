import type { Clock, IdGenerator } from '@domain'

export class FakeIdGenerator implements IdGenerator {
  private next = 0

  newId(): string {
    this.next += 1
    return `id-${this.next}`
  }
}

export class FakeClock implements Clock {
  private current: number

  constructor(start = 1_700_000_000_000) {
    this.current = start
  }

  now(): number {
    return this.current
  }

  advance(ms: number): void {
    this.current += ms
  }
}
