/* -----------------------------------------------------------------------
 * Centralised client-side route path constants.
 *
 * Use these constants in <Link to={PATHS.books}> and in the <Route> definitions
 * so that changing a path string never requires hunting across multiple files.
 * ----------------------------------------------------------------------- */

export const PATHS = {
  home: "/",
  books: "/books",
  members: "/members",
  borrowings: "/borrowings",
  fines: "/fines",
} as const;
