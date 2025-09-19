// app/api/your-endpoint/route.ts (or [...route]/route.ts for dynamic routes)
import { Repository } from "@/common/api/repository/Repository";
import { NextRequest } from "next/server";

// Utils
function parseNumberId(rawId: string | string[] | null): number {
  if (Array.isArray(rawId)) rawId = rawId[0];
  if (rawId === null) throw new Error("Missing id");
  const parsed = Number(rawId);
  if (isNaN(parsed)) throw new Error("Invalid id");
  return parsed;
}

function formatError(error: unknown) {
  if (error instanceof Error) {
    return {
      name: error.name,
      message: error.message,
      ...(error.cause ? { cause: String(error.cause) } : {}),
      // stack: error.stack, // Optional: expose only in development
    };
  }
  return { message: "Unknown error", raw: String(error) };
}

interface ControllerOptions<T, ID> {
  idKey?: keyof T & string;
  idParser?: (rawId: string | string[] | null) => ID;
}

export function createController<T, ID = number, CreateInput = Partial<T>>(
  repository: Repository<T, ID, CreateInput>,
  options: ControllerOptions<T, ID> = {}
) {
  const { idKey = "id" as keyof T & string, idParser = parseNumberId as any } =
    options;

  return {
    GET: async (req: NextRequest) => {
      try {
        const query = req.nextUrl.searchParams;
        const idParam = query.get("id");

        if (idParam) {
          const id = idParser(idParam);
          const filter = { [idKey]: id } as Partial<T>;
          const entity = await repository.findFirstBy(filter);
          if (!entity) {
            return new Response(JSON.stringify(null));
          }
          return new Response(JSON.stringify(entity), { status: 200 });
        }

        // Step 1: Define known unique keys
        const uniqueKeys = ["slug"]; // Add more if needed

        // Step 2: Collect filters
        const filterEntries: [string, string | number][] = [];
        query.forEach((value, key) => {
          if (key !== "id") {
            if (key.endsWith("Id")) {
              try {
                const parsedId = idParser(value);
                filterEntries.push([key, parsedId]);
              } catch (e) {
                console.warn(`Invalid ${key}: ${value}`, e);
              }
            } else {
              filterEntries.push([key, value]);
            }
          }
        });

        const filter = Object.fromEntries(filterEntries) as Partial<T>;

        // Step 3: Check if a unique key is used alone
        const filterKeys = Object.keys(filter);
        const uniqueFilterKey = filterKeys.find((key) =>
          uniqueKeys.includes(key)
        );

        if (uniqueFilterKey && filterKeys.length === 1) {
          const entity = await repository.findFirstBy(filter);
          if (!entity) {
            return new Response(JSON.stringify(null));
          }
          return new Response(JSON.stringify(entity), { status: 200 });
        }

        // Default to findManyBy
        const entities = await repository.findManyBy(filter);
        return new Response(JSON.stringify(entities), { status: 200 });
      } catch (error) {
        console.error(error);
        return new Response(JSON.stringify({ error: formatError(error) }), {
          status: 500,
        });
      }
    },

    POST: async (req: NextRequest) => {
      try {
        const body = await req.json();
        const created = await repository.create(body as CreateInput);
        return new Response(JSON.stringify(created), { status: 201 });
      } catch (error) {
        console.error(error);
        return new Response(JSON.stringify({ error: formatError(error) }), {
          status: 500,
        });
      }
    },

    PUT: async (req: NextRequest) => {
      try {
        const query = req.nextUrl.searchParams;
        const idParam = query.get("id");
        if (!idParam) {
          return new Response(
            JSON.stringify({ error: "Missing id in query" }),
            {
              status: 400,
            }
          );
        }

        const id = idParser(idParam);
        const body = await req.json();
        const updated = await repository.update(id, body as Partial<T>);
        if (!updated) {
          return new Response(JSON.stringify({ error: "Entity not found" }), {
            status: 404,
          });
        }

        return new Response(JSON.stringify(updated), { status: 200 });
      } catch (error) {
        console.error(error);
        return new Response(JSON.stringify({ error: formatError(error) }), {
          status: 500,
        });
      }
    },

    DELETE: async (req: NextRequest) => {
      try {
        const query = req.nextUrl.searchParams;
        const idParam = query.get("id");
        if (!idParam) {
          return new Response(
            JSON.stringify({ error: "Missing id in query" }),
            {
              status: 400,
            }
          );
        }

        const id = idParser(idParam);
        await repository.delete(id);

        return new Response(null, { status: 204 });
      } catch (error) {
        console.error(error);
        return new Response(JSON.stringify({ error: formatError(error) }), {
          status: 500,
        });
      }
    },
  };
}
