import { FetchHttpClient } from "../client/FetchHttpClient";
import { HttpClient, FetchOptions } from "../client/HttpClient";
import { ToastErrorHandler } from "../error/ToastErrorHandler";
import { buildUrl } from "../utils";

export type PreProcessFn<T> = (
  data: Partial<T>,
  extraProps?: Record<string, any>
) => Partial<T> | Promise<Partial<T>>;

export type PostProcessFn<T> = (
  data: T,
  extraProps?: Record<string, any>
) => void | Promise<void>;

export class HttpRepository<T, ID = number, CreateInput = Partial<T>> {
  private preCreate?: PreProcessFn<T>;
  private preUpdate?: PreProcessFn<T>;
  private postCreate?: PostProcessFn<T>;

  constructor(
    private readonly baseUrl: string,
    private readonly client: HttpClient = new FetchHttpClient(
      new ToastErrorHandler()
    )
  ) {}

  setPreCreate(fn: PreProcessFn<T>) {
    this.preCreate = fn;
  }

  setPreUpdate(fn: PreProcessFn<T>) {
    this.preUpdate = fn;
  }

  setPostCreate(fn: PostProcessFn<T>) {
    this.postCreate = fn;
  }

  private async request<R>(
    opts: FetchOptions & { query?: Record<string, any> }
  ): Promise<R | null> {
    const url = buildUrl(this.baseUrl, opts.query);
    return await this.client.request<R>(url, opts);
  }

  async create(item: CreateInput): Promise<T> {
    const processed = this.preCreate
      ? await this.preCreate(item as Partial<T>)
      : item;

    const created = (await this.request<T>({
      method: "POST",
      body: processed,
    }))!;

    if (this.postCreate) {
      await this.postCreate(created);
    }

    return created;
  }

  async update(id: ID, updates: Partial<T>): Promise<T | null> {
    const processed = this.preUpdate ? await this.preUpdate(updates) : updates;
    return await this.request<T | null>({
      method: "PUT",
      query: { id },
      body: processed,
    });
  }

  async findFirstBy(filter: Partial<T>): Promise<T | null> {
    return await this.request<T | null>({ query: filter });
  }

  async findManyBy(filter: Partial<T>): Promise<T[]> {
    return (await this.request<T[]>({ query: filter })) ?? [];
  }

  async delete(id: ID): Promise<T> {
    return (await this.request<T>({
      method: "DELETE",
      query: { id },
    }))!;
  }
}
