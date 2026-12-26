import {observed} from '../../fixture/check.mjs';
export const dynamic = 'force-static';
export function GET() {
  return Response.json({palette: observed[0] === 'missing' ? null : observed[0], staticControl: observed[1]});
}
