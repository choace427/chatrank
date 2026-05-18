export class Semaphore {
  private counter = 0
  private pending: (() => void)[] = []
  constructor(private size: number) {}

  public acquire(): Promise<void> {
    return new Promise<void>((resolve) => {
      this.pending.push(resolve)
      this.tryAcquire()
    })
  }

  public async withAcquire(fn: () => Promise<void>): Promise<void> {
    await this.acquire()
    try {
      await fn()
    } finally {
      this.release()
    }
  }

  public release() {
    this.counter--
    this.tryAcquire()
  }

  private tryAcquire() {
    if (this.counter < this.size) {
      const f = this.pending.shift()
      if (f) {
        f()
        this.counter++
      }
    }
  }
}
