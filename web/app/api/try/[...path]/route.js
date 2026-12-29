import { visit } from "../../../../lib/visit.js";

export const maxDuration = 60;
// The sample shop, the sample console and drawing a shop. lib/visit.js holds the one list of what may be called.
const handle = async (request, { params }) => visit(request, (await params).path);
export { handle as DELETE, handle as GET, handle as PATCH, handle as POST, handle as PUT };
