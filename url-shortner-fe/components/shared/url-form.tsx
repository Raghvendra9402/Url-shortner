"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import * as z from "zod";
import axios from "axios";
import { useState } from "react";
import Link from "next/link";
import {
  CheckIcon,
  CopyIcon,
  Link2Icon,
  RotateCcwIcon,
  ArrowRightIcon,
  Loader2Icon,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";

const formSchema = z.object({
  url: z.url("Please enter a valid URL (include https://)"),
});

type FormValues = z.infer<typeof formSchema>;

export function UrlForm() {
  const [isPending, setIsPending] = useState(false);
  const [shortCode, setShortCode] = useState("");
  const [copied, setCopied] = useState(false);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { url: "" },
  });

  const shortUrl = shortCode ? `https://api.rsxdev.co.in/${shortCode}` : "";

  const onSubmit = async (values: FormValues) => {
    try {
      setShortCode("");
      setIsPending(true);
      const res = await axios.post("https://api.rsxdev.co.in/shorten", values);
      setShortCode(res.data.shortCode);
      toast.success("URL shortened successfully!");
    } catch (error) {
      if (axios.isAxiosError(error)) {
        toast.error(error.response?.data?.message || "Something went wrong!");
      }
    } finally {
      setIsPending(false);
    }
  };

  const handleCopy = async () => {
    if (!shortUrl) return;
    try {
      await navigator.clipboard.writeText(shortUrl);
      setCopied(true);
      toast.success("Copied to clipboard!");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Failed to copy");
    }
  };

  const handleReset = () => {
    form.reset();
    setShortCode("");
    setCopied(false);
  };

  return (
    <Card className="w-full max-w-md overflow-hidden border-0 shadow-2xl shadow-indigo-100/50 rounded-2xl">
      <div className="h-1 w-full bg-linear-to-r from-indigo-500 via-violet-500 to-pink-500" />

      <CardHeader className="pb-4 pt-6 px-6">
        <div className="mb-3">
          <Badge
            variant="secondary"
            className="gap-1.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-100 text-[10px] font-semibold tracking-widest uppercase px-3 py-1"
          >
            <span className="size-1.5 rounded-full bg-indigo-500 animate-pulse" />
            Free &amp; Instant
          </Badge>
        </div>

        <CardTitle className="text-2xl font-extrabold tracking-tight text-slate-900">
          Shorten any URL
        </CardTitle>
        <CardDescription className="text-sm text-slate-500 mt-1">
          Paste your long link and get a clean, shareable one in a click.
        </CardDescription>
      </CardHeader>

      <CardContent className="px-6 pb-4">
        <form id="url-shortener-form" onSubmit={form.handleSubmit(onSubmit)}>
          <div className="space-y-1.5">
            <Label
              htmlFor="url-input"
              className="text-[11px] font-semibold tracking-widest uppercase text-slate-400"
            >
              Your URL
            </Label>

            <Controller
              name="url"
              control={form.control}
              render={({ field, fieldState }) => (
                <div className="space-y-1.5">
                  <div className="relative flex items-center">
                    <Link2Icon
                      className="absolute left-3.5 size-4 text-slate-400 pointer-events-none"
                      aria-hidden
                    />
                    <Input
                      {...field}
                      id="url-input"
                      type="url"
                      placeholder="https://example.com/very/long/url..."
                      autoComplete="off"
                      spellCheck={false}
                      aria-invalid={fieldState.invalid}
                      className={cn(
                        "pl-10 h-12 font-mono text-sm bg-slate-50 border-slate-200 rounded-xl",
                        "placeholder:text-slate-400 placeholder:font-sans",
                        "focus-visible:ring-indigo-500/30 focus-visible:border-indigo-400",
                        "transition-all duration-150",
                        fieldState.invalid &&
                          "border-red-400 bg-red-50/50 focus-visible:ring-red-500/20 focus-visible:border-red-400",
                      )}
                    />
                  </div>

                  {fieldState.invalid && fieldState.error && (
                    <p
                      className="flex items-center gap-1.5 text-xs text-red-500 font-medium"
                      role="alert"
                    >
                      <span className="inline-flex size-3.5 shrink-0 items-center justify-center rounded-full bg-red-100 text-[9px] font-bold text-red-500">
                        !
                      </span>
                      {fieldState.error.message}
                    </p>
                  )}
                </div>
              )}
            />
          </div>
        </form>
      </CardContent>

      <CardFooter className="flex flex-col gap-4 px-6 pb-6">
        <div className="flex w-full gap-2.5">
          <Button
            type="button"
            variant="outline"
            onClick={handleReset}
            className="h-12 rounded-xl border-slate-200 text-slate-500 hover:text-slate-900 hover:bg-slate-50 gap-1.5 font-semibold"
          >
            <RotateCcwIcon className="size-3.5" />
            Reset
          </Button>

          <Button
            type="submit"
            form="url-shortener-form"
            disabled={isPending}
            className="h-12 flex-1 rounded-xl bg-indigo-600 hover:bg-indigo-700 active:scale-[0.98] text-white font-bold gap-2 transition-all duration-150 shadow-md shadow-indigo-200"
          >
            {isPending ? (
              <>
                <Loader2Icon className="size-4 animate-spin" />
                Shortening…
              </>
            ) : (
              <>
                Shorten
                <ArrowRightIcon className="size-4" />
              </>
            )}
          </Button>
        </div>

        {shortUrl && (
          <div className="w-full animate-in fade-in slide-in-from-bottom-2 duration-300">
            <div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50/60 px-4 py-3">
              <div className="flex size-7 shrink-0 items-center justify-center rounded-full bg-emerald-100">
                <CheckIcon className="size-4 text-emerald-600" />
              </div>

              <Link
                href={shortUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 truncate font-mono text-[13px] font-medium text-indigo-600 hover:underline underline-offset-2"
              >
                {shortUrl}
              </Link>

              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={handleCopy}
                aria-label={copied ? "Copied!" : "Copy to clipboard"}
                className={cn(
                  "h-8 w-8 shrink-0 rounded-lg border transition-all duration-150",
                  copied
                    ? "border-emerald-400 bg-emerald-100 text-emerald-600 hover:bg-emerald-100"
                    : "border-slate-200 bg-white text-slate-500 hover:text-slate-900 hover:bg-slate-50",
                )}
              >
                {copied ? (
                  <CheckIcon className="size-3.5" />
                ) : (
                  <CopyIcon className="size-3.5" />
                )}
              </Button>
            </div>
          </div>
        )}

        <Separator className="bg-slate-100" />

        <div className="grid w-full grid-cols-3 gap-2.5">
          {[
            { value: "∞", label: "No expiry" },
            { value: "0ms", label: "Redirect lag" },
            { value: "Free", label: "Always" },
          ].map(({ value, label }) => (
            <div
              key={label}
              className="flex flex-col items-center rounded-xl bg-slate-50 py-2.5 px-2"
            >
              <span className="text-lg font-extrabold tracking-tight text-slate-800">
                {value}
              </span>
              <span className="mt-0.5 text-[11px] text-slate-400">{label}</span>
            </div>
          ))}
        </div>
      </CardFooter>
    </Card>
  );
}
