/* -----------------------------------------------------------------------
 * Centralised API endpoint path definitions.
 *
 * Import `API` wherever you need an endpoint path instead of writing
 * strings inline. This means changes to the API prefix only need to
 * happen in one place.
 * ----------------------------------------------------------------------- */

export const API = {
  books: {
    list: "/api/v1/books",
    create: "/api/v1/books",
    detail: (id: string) => `/api/v1/books/${id}`,
    update: (id: string) => `/api/v1/books/${id}`,
    delete: (id: string) => `/api/v1/books/${id}`,
  },
  members: {
    list: "/api/v1/members",
    create: "/api/v1/members",
    detail: (id: string) => `/api/v1/members/${id}`,
    update: (id: string) => `/api/v1/members/${id}`,
    delete: (id: string) => `/api/v1/members/${id}`,
    borrowings: (memberId: string) => `/api/v1/members/${memberId}/borrowings`,
    fines: (memberId: string) => `/api/v1/members/${memberId}/fines`,
  },
  borrowings: {
    list: "/api/v1/borrowings",
    create: "/api/v1/borrowings",
    detail: (id: string) => `/api/v1/borrowings/${id}`,
    return: (id: string) => `/api/v1/borrowings/${id}/return`,
  },
  fines: {
    list: "/api/v1/fines",
    create: "/api/v1/fines",
    update: (id: string) => `/api/v1/fines/${id}`,
    delete: (id: string) => `/api/v1/fines/${id}`,
    pay: (id: string) => `/api/v1/fines/${id}/pay`,
  },
} as const;