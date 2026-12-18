"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useProfileStore } from "@/features/profile/profile-store";

const profileSchema = z.object({
  displayName: z.string().trim().min(1, "Add a name.").max(40),
});

type ProfileValues = z.infer<typeof profileSchema>;

export function LocalProfileForm({
  submitLabel,
  redirectTo = "/dashboard",
}: {
  submitLabel: string;
  redirectTo?: string;
}) {
  const router = useRouter();
  const displayName = useProfileStore((state) => state.displayName);
  const setDisplayName = useProfileStore((state) => state.setDisplayName);
  const form = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: { displayName },
  });

  useEffect(() => {
    form.reset({ displayName });
  }, [displayName, form]);

  function onSubmit(values: ProfileValues) {
    setDisplayName(values.displayName);
    router.push(redirectTo);
  }

  return (
    <form className="flex flex-col gap-4" onSubmit={form.handleSubmit(onSubmit)}>
      <Input label="Name" {...form.register("displayName")} error={form.formState.errors.displayName?.message} />
      <Button variant="primary" type="submit">
        {submitLabel}
      </Button>
    </form>
  );
}
