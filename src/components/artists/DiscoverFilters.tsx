"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { RotateCcw, Search, SlidersHorizontal } from "lucide-react";
import { siteConfig } from "@/config/site";
import { Button, Input, Label, Select } from "@/components/ui/primitives";

interface DiscoverFiltersBarProps {
  initial: {
    q?: string;
    city?: string;
    type?: string;
    genre?: string;
    instrument?: string;
    eventType?: string;
    date?: string;
    maxRate?: string;
  };
}

export function DiscoverFiltersBar({ initial }: DiscoverFiltersBarProps) {
  const router = useRouter();
  const [q, setQ] = useState(initial.q ?? "");
  const [city, setCity] = useState(initial.city ?? "");
  const [type, setType] = useState(initial.type ?? "");
  const [genre, setGenre] = useState(initial.genre ?? "");
  const [instrument, setInstrument] = useState(initial.instrument ?? "");
  const [eventType, setEventType] = useState(initial.eventType ?? "");
  const [date, setDate] = useState(initial.date ?? "");
  const [maxRate, setMaxRate] = useState(initial.maxRate ?? "");

  const applyFilters = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (q.trim()) params.set("q", q.trim());
    if (city) params.set("city", city);
    if (type) params.set("type", type);
    if (genre) params.set("genre", genre);
    if (instrument) params.set("instrument", instrument);
    if (eventType) params.set("eventType", eventType);
    if (date) params.set("date", date);
    if (maxRate) params.set("maxRate", maxRate);
    router.push(`/discover${params.toString() ? `?${params.toString()}` : ""}`);
  };

  const resetFilters = () => {
    setQ("");
    setCity("");
    setType("");
    setGenre("");
    setInstrument("");
    setEventType("");
    setDate("");
    setMaxRate("");
    router.push("/discover");
  };

  return (
    <form
      onSubmit={applyFilters}
      className="rounded-2xl border border-[#522B5B] bg-[#2B124C] p-5 space-y-4"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.14em] text-[#DFB6B2]">
          <SlidersHorizontal className="h-3.5 w-3.5" />
          Filter talent
        </div>
        <button
          type="button"
          onClick={resetFilters}
          className="inline-flex items-center gap-1 text-xs text-[#DFB6B2] hover:text-[#FBE4D8] cursor-pointer"
        >
          <RotateCcw className="h-3 w-3" /> Reset
        </button>
      </div>

      <div>
        <Label htmlFor="f-q">Keyword</Label>
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#DFB6B2]/70" />
          <Input
            id="f-q"
            className="pl-9"
            placeholder="Name, bio, style..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
      </div>

      <div>
        <Label htmlFor="f-type">Act type</Label>
        <Select
          id="f-type"
          value={type}
          onChange={(e) => setType(e.target.value)}
        >
          <option value="">Bands &amp; Musicians</option>
          <option value="band">Bands only</option>
          <option value="musician">Independent Musicians only</option>
        </Select>
      </div>

      <div>
        <Label htmlFor="f-city">Location</Label>
        <Select
          id="f-city"
          value={city}
          onChange={(e) => setCity(e.target.value)}
        >
          <option value="">All locations</option>
          {siteConfig.cities.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </Select>
      </div>

      <div>
        <Label htmlFor="f-instrument">Instrument</Label>
        <Select
          id="f-instrument"
          value={instrument}
          onChange={(e) => setInstrument(e.target.value)}
        >
          <option value="">Any instrument</option>
          {siteConfig.instruments.map((inst) => (
            <option key={inst} value={inst}>
              {inst}
            </option>
          ))}
        </Select>
      </div>

      <div>
        <Label htmlFor="f-genre">Genre</Label>
        <Select
          id="f-genre"
          value={genre}
          onChange={(e) => setGenre(e.target.value)}
        >
          <option value="">Any genre</option>
          {siteConfig.genres.map((g) => (
            <option key={g} value={g}>
              {g}
            </option>
          ))}
        </Select>
      </div>

      <div>
        <Label htmlFor="f-event">Event type</Label>
        <Select
          id="f-event"
          value={eventType}
          onChange={(e) => setEventType(e.target.value)}
        >
          <option value="">Any event</option>
          {siteConfig.eventTypes.map((ev) => (
            <option key={ev} value={ev}>
              {ev}
            </option>
          ))}
        </Select>
      </div>

      <div>
        <Label htmlFor="f-date">Available on date</Label>
        <Input
          id="f-date"
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
        />
      </div>

      <div>
        <Label htmlFor="f-rate">Max starting rate ({siteConfig.currency.symbol})</Label>
        <Input
          id="f-rate"
          type="number"
          min={0}
          step={1000}
          placeholder="e.g. 25000"
          value={maxRate}
          onChange={(e) => setMaxRate(e.target.value)}
        />
      </div>

      <Button type="submit" className="w-full">
        Apply filters
      </Button>
    </form>
  );
}
