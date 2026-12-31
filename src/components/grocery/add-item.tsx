"use client";

import { useActionState, useEffect, useState } from "react";
import { addCatalogGroceryItem, readGroceryCatalog } from "@/app/grocery/actions";
import { KitchenDialog } from "@/components/kitchen-dialog";
import { useUnitSystem } from "@/components/units/measure";
import { unitChoices, usualUnit } from "@/lib/recipes/measures";

const field = "min-h-11 min-w-0 rounded-lg border-2 border-border bg-background px-2";

export function AddGroceryItem() {
  return (
    <KitchenDialog title="Add grocery item" buttonText="Add item"
      buttonClass="inline-flex min-h-11 items-center rounded-lg border-2 border-border bg-[#ffd476] px-3 font-bold">
      <GroceryForm />
    </KitchenDialog>
  );
}

function GroceryForm() {
  const [catalog, setCatalog] = useState<Awaited<ReturnType<typeof readGroceryCatalog>>>();
  const system = useUnitSystem();
  const [chosen, setChosen] = useState<string>();
  const [unit, setUnit] = useState<string>("count");
  const item = catalog?.find(({ id }) => id === chosen);
  const [result, submit, pending] = useActionState(addCatalogGroceryItem, null);

  useEffect(() => {
    let active = true;
    readGroceryCatalog().then(
      (data) => { if (active) setCatalog(data); },
      () => { if (active) setCatalog(null); },
    );
    return () => { active = false; };
  }, []);

  if (catalog === undefined) return <p role="status">Loading ingredients…</p>;
  if (!catalog?.length) return <p role="alert">Couldn’t load the ingredient catalog.</p>;

  return (
    <form action={submit} className="grid gap-3">
      <label className="grid gap-1 font-semibold">
        Ingredient
        <select className={field} name="ingredient" defaultValue="" required
          onChange={(event) => {
            const next = catalog.find(({ id }) => id === event.target.value);
            setChosen(next?.id);
            setUnit(usualUnit(system, next?.default_unit ?? "count"));
          }}>
          <option value="" disabled>Choose an ingredient</option>
          {catalog.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
        </select>
      </label>
      <div className="grid grid-cols-2 gap-3">
        <label className="grid min-w-0 gap-1 font-semibold">
          Quantity
          <input className={field} name="quantity" type="number" inputMode="decimal"
            min="0.0001" max="9999999999.9999" step="0.0001" defaultValue="1" required />
        </label>
        <label className="grid min-w-0 gap-1 font-semibold">
          Unit
          <select className={field} name="unit" value={unit} onChange={(event) => setUnit(event.target.value)}>
            {unitChoices(system, item).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>
      </div>
      <button type="submit" className={field + " bg-[#9be4be] font-bold"} disabled={pending}>
        {pending ? "Adding…" : "Add to list"}
      </button>
      {result && ("error" in result ? <p role="alert">{result.error}</p> : <p role="status">Added to your list.</p>)}
    </form>
  );
}
