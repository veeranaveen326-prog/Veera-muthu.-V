import React, { useState } from "react";
import { Sparkles, Check, ShoppingBag, AlertCircle, Heart } from "lucide-react";
import { ShopItem, UserProfile } from "../types";
import { shopItems } from "../data/lessonsData";

interface ShopProps {
  userProfile: UserProfile;
  onPurchase: (item: ShopItem) => void;
}

export default function Shop({ userProfile, onPurchase }: ShopProps) {
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleBuy = (item: ShopItem) => {
    setSuccessMsg(null);
    setErrorMsg(null);

    if (userProfile.stats.gems < item.cost) {
      setErrorMsg(`Insufficient gems! You need ${item.cost - userProfile.stats.gems} more gems to purchase this item.`);
      return;
    }

    if (item.type === "heart" && userProfile.stats.lives >= 5) {
      setErrorMsg("Your Hearts are already full!");
      return;
    }

    // Process Purchase
    onPurchase(item);
    setSuccessMsg(`Successfully purchased ${item.name}!`);
  };

  return (
    <div id="shop-container" className="max-w-xl mx-auto px-4 py-6 space-y-6">
      <div className="text-center space-y-2">
        <div className="inline-flex bg-indigo-50 dark:bg-indigo-950/40 p-3.5 rounded-xl text-indigo-600 dark:text-indigo-400 mb-2">
          <ShoppingBag className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-100">Veera Gem Shop</h2>
        <p className="text-zinc-500 dark:text-zinc-400 text-sm max-w-sm mx-auto">
          Complete daily challenges, claim streak bonuses, and spend your hard-earned gems here!
        </p>
      </div>

      {/* User Gems balance indicator */}
      <div className="bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-xl p-6 flex items-center justify-between shadow-xs">
        <div>
          <span className="text-xs uppercase tracking-wider font-bold text-zinc-500 dark:text-zinc-400">Available Wealth</span>
          <h3 className="text-3xl font-extrabold flex items-center gap-2 mt-1 text-indigo-600 dark:text-indigo-400">
            <Sparkles className="w-8 h-8 fill-indigo-100 text-indigo-600 dark:fill-indigo-950 dark:text-indigo-400 animate-pulse" />
            {userProfile.stats.gems} <span className="text-sm font-normal text-zinc-500">Gems</span>
          </h3>
        </div>
        <div className="bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 px-4 py-2 rounded-lg border border-indigo-100 dark:border-indigo-900/30 text-xs font-bold">
          Streak Multiplier active!
        </div>
      </div>

      {/* Status updates notifications */}
      {successMsg && (
        <div className="bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 text-xs p-3.5 rounded-lg border border-emerald-200/50 flex items-center gap-2">
          <Check className="w-4 h-4 text-emerald-500 shrink-0" />
          <span className="font-bold">{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="bg-rose-50 dark:bg-rose-950/30 text-rose-600 dark:text-rose-400 text-xs p-3.5 rounded-lg border border-rose-100 dark:border-rose-900/30 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
          <span className="font-bold">{errorMsg}</span>
        </div>
      )}

      {/* Shop Items List */}
      <div className="space-y-3">
        {shopItems.map((item) => {
          const count = userProfile.itemsPurchased[item.id] || 0;
          return (
            <div
              key={item.id}
              className="bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-xl p-4 flex items-center justify-between hover:shadow-xs transition-shadow"
            >
              <div className="flex gap-4 items-center">
                <span className="text-3xl bg-zinc-50 dark:bg-zinc-950 p-2 rounded-lg border border-gray-100 dark:border-zinc-800">{item.icon}</span>
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h4 className="font-bold text-zinc-800 dark:text-zinc-100">{item.name}</h4>
                    {count > 0 && (
                      <span className="bg-zinc-100 dark:bg-zinc-850 text-zinc-500 px-2 py-0.5 rounded-md text-[10px] font-bold">
                        Owned: {count}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-normal max-w-xs">{item.description}</p>
                </div>
              </div>

              <button
                onClick={() => handleBuy(item)}
                className="bg-zinc-50 hover:bg-zinc-100 dark:bg-zinc-950 dark:hover:bg-zinc-850 border border-indigo-600 text-indigo-600 dark:text-indigo-400 font-extrabold px-4 py-2.5 rounded-lg text-xs transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 fill-indigo-100 text-indigo-600 dark:fill-indigo-950 dark:text-indigo-400" />
                <span>{item.cost}</span>
              </button>
            </div>
          );
        })}
      </div>

    </div>
  );
}
