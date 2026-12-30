"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Heart } from "lucide-react";
import { useCart, type CartItem } from "@/components/cart/CartProvider";
import { Qty } from "@/components/cart/CartDrawer";
import { toggleWishlist } from "@/lib/actions/store";
import { inr, initialChoices, optionsText, priceWithOptions, usableOptions } from "@/lib/utils";
import { OptionPicker } from "./OptionPicker";
import type { ProductOption } from "@/lib/types";
import { CUSTOM_LEAD_TIME } from "@/lib/site";
import { WhatsAppLink } from "./WhatsAppLink";

export function AddToCart({
  product,
  options,
  comingSoon = false,
  saved: initialSaved,
  signedIn,
}: {
  product: Omit<CartItem, "quantity" | "lineId" | "options">;
  options?: ProductOption[] | null;
  comingSoon?: boolean;
  saved: boolean;
  signedIn: boolean;
}) {
  const { add } = useCart();
  const router = useRouter();
  const choices = usableOptions(options);
  const [chosen, setChosen] = useState<Record<string, string>>(() => initialChoices(choices));
  const [qty, setQty] = useState(1);
  const [saved, setSaved] = useState(initialSaved);
  const [pending, start] = useTransition();
  const soldOut = product.stock <= 0;
  const price = priceWithOptions(product.price, choices, chosen);
  const hasExtras = choices.some((o) => o.values.some((v) => Number(v.price) > 0));

  return (
    <div className="space-y-8">
      <OptionPicker options={choices} chosen={chosen} onChange={(name, value) => setChosen((c) => ({ ...c, [name]: value }))} showExtraPrice={!comingSoon} />

      {comingSoon ? (
        <div className="space-y-3">
          <button disabled className="btn btn-dark w-full">
            Coming soon
          </button>
          <p className="text-xs text-stone-600">This piece launches soon. Prices and ordering open at launch.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {hasExtras && (
            <p className="text-sm text-stone-600">
              Price for your selection: <span className="font-display text-lg text-ink">{inr(price)}</span>
            </p>
          )}
          <div className="flex flex-wrap items-center gap-3">
            {!soldOut && <Qty value={qty} max={product.stock} onChange={(n) => setQty(Math.max(1, n))} />}
            <button disabled={soldOut} onClick={() => add({ ...product, price, options: chosen }, qty)} className="btn btn-dark min-w-[9rem] flex-1">
              {soldOut ? "Sold out" : "Add to bag"}
            </button>
            <button
              aria-label={saved ? "Remove from wishlist" : "Save to wishlist"}
              disabled={pending}
              onClick={() => {
                if (!signedIn) return router.push(`/login?next=/products/${product.slug}`);
                start(async () => {
                  const r = await toggleWishlist(product.productId);
                  if (r.ok) setSaved(!!r.data?.saved);
                });
              }}
              className="grid h-12 w-12 shrink-0 place-items-center rounded-full border border-stone-200 hover:border-ink cursor-pointer"
            >
              <Heart size={17} strokeWidth={1.4} fill={saved ? "currentColor" : "none"} className={saved ? "text-accent" : ""} />
            </button>
          </div>
          {!soldOut && product.stock <= 5 && <p className="text-xs text-accent">Only {product.stock} left in stock.</p>}
        </div>
      )}

      {/* Customised orders are taken as a WhatsApp chat */}
      <div className="rounded-[14px] border border-stone-200 p-5">
        <p className="font-display text-lg">Want it in another size, polish or fabric?</p>
        <p className="mt-1 text-sm text-stone-600">We make it to your brief. Customised pieces take {CUSTOM_LEAD_TIME}.</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <WhatsAppLink
            text={`Hello Atmosfere Living, I would like to get the ${product.name} customised.\nMy selection: ${optionsText(chosen) || "standard"}\nWhat I would like changed:`}
            className="btn btn-outline !min-h-11"
          >
            Get it customised
          </WhatsAppLink>
          {!comingSoon && (
            <WhatsAppLink
              text={`Hello Atmosfere Living, I would like to order the ${product.name}.\n${optionsText(chosen) ? `Selection: ${optionsText(chosen)}\n` : ""}Quantity: ${qty}`}
              className="btn btn-outline !min-h-11"
              icon={false}
            >
              Order on WhatsApp
            </WhatsAppLink>
          )}
        </div>
      </div>
    </div>
  );
}

