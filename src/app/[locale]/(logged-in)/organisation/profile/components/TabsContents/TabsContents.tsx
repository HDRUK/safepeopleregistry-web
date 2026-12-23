"use client";

import { ProjectsListTabs } from "@/consts/projects";
import { useStore } from "@/data/store";
import { notFound } from "next/navigation";
import useOrganisationStore from "@/queries/useOrganisationStore";
import Projects from "../Projects";
import { PageTabs } from "../../consts/tabs";
import Home from "../Home";

interface TabsContentsProps {
  tabId: string;
  projectsListTab?: ProjectsListTabs;
}

export default function TabsContents({
  tabId,
  projectsListTab,
}: TabsContentsProps) {
  const user = useStore(state => state.getUser());
  const { organisation } = useOrganisationStore();

  if (!user || !organisation) notFound();

  return (
    <>
      {tabId === PageTabs.HOME && <Home />}
      {tabId === PageTabs.PROJECTS && <Projects currentTab={projectsListTab} />}
    </>
  );
}
