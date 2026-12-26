import {observed} from '../fixture/check.mjs';
export default function Page() {
  return <main><p id="contract">{observed.join('|')}</p></main>
}
