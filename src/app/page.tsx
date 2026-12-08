"use client";

import { ChallengesView } from "@/components/challenges/ChallengesView";
import { ClubView } from "@/components/club/ClubView";
import { AppShell } from "@/components/layout/AppShell";
import { MarketView } from "@/components/market/MarketView";
import { SneakerLockerView } from "@/components/sneakers/SneakerLockerView";
import { WalkHubView } from "@/components/walk/WalkHubView";
import { GamoProvider, useGamo } from "@/store/gamo";
import type { AppTab } from "@/types/gamo";

function ActiveTabView() {
  const { activeTab } = useGamo();

  const renderTab = (tab: AppTab) => {
    switch (tab) {
      case "walk":
        return <WalkHubView />;
      case "sneakers":
        return <SneakerLockerView />;
      case "challenges":
        return <ChallengesView />;
      case "market":
        return <MarketView />;
      case "club":
        return <ClubView />;
    }
  };

  return (
    <div key={activeTab} className="gamo-tab-enter min-h-full">
      {renderTab(activeTab)}
    </div>
  );
}

export default function HomePage() {
  return (
    <GamoProvider>
      <AppShell>
        <ActiveTabView />
      </AppShell>
    </GamoProvider>
  );
}
