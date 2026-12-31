// Prints the catalog rows for every Shiny. The price is what three Legendaries cost, which
// is only used to compare trades, because Shinies are never sold.
import { shinies } from "../../src/lib/quests/shinies.ts";

const text = (value) => `'${value.replaceAll("'", "''")}'`;
export const shinyRows = () => `-- Every Shiny, written by art-source/chef-template/shiny-rows.mjs.
insert into public.cosmetics (id, slot, name, price, starter, distribution, rarity, shape, shiny_of)
select shiny.id, original.slot, shiny.name, original.price * 3, false, 'reward', 'shiny', original.shape, original.id
from (values
${Object.entries(shinies).map(([id, { name, shinyOf }]) => `  (${text(id)}, ${text(name)}, ${text(shinyOf)})`).join(",\n")}
) as shiny (id, name, shiny_of)
join public.cosmetics as original on original.id = shiny.shiny_of;
`;

if (process.argv[1] === import.meta.filename) process.stdout.write(shinyRows());
