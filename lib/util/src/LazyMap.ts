export class LazyMap<K, V> extends Map<K, V> {
  constructor(private defaultValue: (k: K) => V) {
    super()
  }

  getNoLazy(key: K): V | undefined {
    return super.get(key)
  }

  get(key: K): V {
    let value = super.get(key)
    if (!super.has(key)) {
      value = this.defaultValue(key)
      super.set(key, value)
    }
    return value!
  }

  set(key: K, value: V): this {
    super.set(key, value)
    return this
  }

  update(key: K, updateFn: (value: V) => V): this {
    super.set(key, updateFn(this.get(key)))
    return this
  }
}

export class LazyArrayMap<K, V> extends LazyMap<K, V[]> {
  constructor() {
    super(() => [])
  }
  push(key: K, value: V): this {
    this.set(key, [...this.get(key), value])
    return this
  }
}

export class CounterMap<K = string> extends LazyMap<K, number> {
  constructor() {
    super(() => 0)
  }
  increment(key: K): this {
    super.update(key, (value) => value + 1)
    return this
  }
  decrement(key: K): this {
    super.update(key, (value) => value - 1)
    return this
  }
}

export class SumMap<K = string> extends LazyMap<K, number> {
  constructor() {
    super(() => 0)
  }
  static fromArray<T>(array: T[], key: keyof T, value: keyof T): SumMap<T[keyof T]> {
    const map = new SumMap<T[keyof T]>()
    for (const item of array) {
      map.add(item[key] as T[keyof T], Number(item[value]))
    }
    return map
  }
  add(key: K, value: number): this {
    super.update(key, (previous) => previous + value)
    return this
  }
  subtract(key: K, value: number): this {
    super.update(key, (previous) => previous - value)
    return this
  }
}

export class AverageMap<K = string> extends LazyMap<K, number> {
  constructor() {
    super(() => 0)
  }
  add(key: K, value: number): this {
    super.update(key, (current) => (current * this.get(key) + value) / (this.get(key) + 1))
    return this
  }
}

export class LazySetMap<K, V> extends LazyMap<K, Set<V>> {
  constructor() {
    super(() => new Set())
  }
  add(key: K, value: V): this {
    this.update(key, s => s.add(value))
    return this
  }
  remove(key: K, value: V): this {
    this.update(key, s => {
      s.delete(value)
      return s
    })
    return this
  }
}