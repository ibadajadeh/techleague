import React from "react";
import { ScrollProgressRail } from "@/components/studio/MotionPrimitives";
import { StudioHeader } from "@/components/studio/StudioHeader";
import { StudioHero } from "@/components/studio/StudioHero";
import { StudioManifesto } from "@/components/studio/StudioManifesto";
import { StudioWork } from "@/components/studio/StudioWork";
import { StudioTeam } from "@/components/studio/StudioTeam";
import { StudioContact } from "@/components/studio/StudioContact";
import { StudioFooter } from "@/components/studio/StudioFooter";

export default function StudioPage() {
  return (
    <>
      <ScrollProgressRail />
      <StudioHeader />
      <main id="studio-main">
        <StudioHero />
        <StudioManifesto />
        <StudioWork />
        <StudioTeam />
        <StudioContact />
      </main>
      <StudioFooter />
    </>
  );
}
