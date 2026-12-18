import type { Metadata } from "next";

import { PageHeader } from "@/components/layout/PageHeader";
import { TemplateGallery } from "@/features/templates/components/TemplateGallery";

export const metadata: Metadata = { title: "Templates" };

export default function TemplatesPage() {
  return (
    <>
      <PageHeader
        title="Templates"
        description="Each template is a starting graph. Using one creates a new board with its own copy of the nodes."
      />
      <div className="px-4 py-6 sm:px-6">
        <TemplateGallery />
      </div>
    </>
  );
}
