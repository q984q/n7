"use client";

import React, { useRef, useState } from "react";
import { ArrowRight, CheckCircle2, Paperclip, X } from "lucide-react";

interface LeadCaptureSectionProps {
  title?: string;
  subtitle?: string;
  source?: string;
}

export function LeadCaptureSection({
  title = "Рассчитаем под ваш объект",
  subtitle = "Укажите размеры или прикрепите готовый план / ТЗ — подготовим КП с доставкой по Казахстану.",
  source = "Форма на странице",
}: LeadCaptureSectionProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("");
  const [message, setMessage] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [ticketId, setTicketId] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const form = new FormData();
      form.append("name", name);
      form.append("phone", phone);
      form.append("city", city || "Казахстан");
      form.append("type", "Запрос КП");
      form.append("message", message);
      form.append("source", source);
      if (file) form.append("file", file);

      const res = await fetch("/api/lead", {
        method: "POST",
        body: form,
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(data.error || "Укажите имя и телефон");
      } else {
        setTicketId(data.ticketId);
        setName("");
        setPhone("");
        setCity("");
        setMessage("");
        setFile(null);
      }
    } catch {
      setError("Ошибка отправки. Попробуйте ещё раз.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="py-12 sm:py-20 bg-canvas">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-[24px] bg-[#14211e] p-6 sm:p-10 lg:p-12 text-white shadow-elevated">
          <div className="grid gap-8 lg:grid-cols-12 items-center">
            <div className="lg:col-span-5 space-y-4">
              <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-[10.5px] font-bold uppercase tracking-[0.16em] text-white/85">
                <span className="h-1.5 w-1.5 rounded-full bg-track" />
                Расчёт КП · Казахстан
              </span>
              <h2 className="text-2xl sm:text-4xl font-extrabold leading-[1.1] tracking-[-0.025em]">
                {title}
              </h2>
              <p className="text-sm leading-relaxed text-white/65 max-w-md">
                {subtitle}
              </p>
              <div className="flex flex-wrap gap-x-5 gap-y-2 pt-1">
                {[
                  "Договор и счёт",
                  "Образцы по запросу",
                  "Монтаж по запросу",
                ].map((tag) => (
                  <span
                    key={tag}
                    className="flex items-center gap-2 text-xs font-semibold text-white/80"
                  >
                    <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-track-soft" />
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="rounded-[20px] bg-white p-5 sm:p-7 text-ink">
                {ticketId ? (
                  <div className="py-8 text-center space-y-3">
                    <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
                    <h3 className="text-lg font-extrabold text-ink">
                      Заявка {ticketId} принята
                    </h3>
                    <p className="text-xs text-ink/55">
                      Свяжемся с вами для уточнения деталей и расчёта КП.
                    </p>
                    <button
                      type="button"
                      onClick={() => setTicketId("")}
                      className="inline-flex rounded-full bg-canvas px-5 py-2 text-xs font-bold text-ink hover:bg-ink/10 transition-colors"
                    >
                      Новый запрос
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-3">
                    <p className="text-xs text-ink/60">* Обязательные поля</p>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <label className="n7-form-label">
                        Имя *
                        <input
                          type="text"
                          autoComplete="name"
                          required
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Например, Айдана"
                          className="n7-form-field mt-1.5 h-12"
                        />
                      </label>
                      <label className="n7-form-label">
                        Телефон / WhatsApp *
                        <input
                          type="tel"
                          autoComplete="tel"
                          required
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="+7"
                          className="n7-form-field mt-1.5 h-12"
                        />
                      </label>
                    </div>
                    <label className="n7-form-label">
                      Город доставки
                      <input
                        type="text"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        placeholder="Например, Алматы"
                        className="n7-form-field mt-1.5 h-12"
                      />
                    </label>
                    <label className="n7-form-label">
                      Комментарий
                      <textarea
                        rows={2}
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Размеры зала, модель, цвет или нужный монтаж"
                        className="n7-form-field mt-1.5 resize-y py-3"
                      />
                    </label>

                    {/* Прикрепление плана / сметы / ТЗ */}
                    <div>
                      <input
                        ref={fileRef}
                        type="file"
                        accept=".pdf,.jpg,.jpeg,.png,.webp,.xls,.xlsx,.csv,.doc,.docx,.dwg,.dxf,.txt,.zip"
                        onChange={(e) => setFile(e.target.files?.[0] || null)}
                        className="hidden"
                      />
                      {file ? (
                        <div className="inline-flex max-w-full items-center gap-2 rounded-full bg-canvas px-3.5 py-2 text-xs font-semibold text-ink">
                          <Paperclip className="h-3.5 w-3.5 shrink-0 text-track" />
                          <span className="truncate">{file.name}</span>
                          <button
                            type="button"
                            onClick={() => {
                              setFile(null);
                              if (fileRef.current) fileRef.current.value = "";
                            }}
                            aria-label="Удалить файл"
                            className="text-ink/45 hover:text-red-600"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => fileRef.current?.click()}
                          className="inline-flex items-center gap-1.5 rounded-full bg-canvas px-3.5 py-2 text-xs font-semibold text-ink/70 hover:text-ink transition-colors"
                        >
                          <Paperclip className="h-3.5 w-3.5 text-track" />
                          Прикрепить план, смету или ТЗ (до 8 МБ)
                        </button>
                      )}
                    </div>

                    {error && (
                      <div role="alert" className="rounded-xl bg-red-50 px-3.5 py-2 text-xs font-medium text-red-700">
                        {error}
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-track text-sm font-extrabold text-white hover:bg-track-hover active:scale-[0.99] transition-all disabled:opacity-60"
                    >
                      {submitting ? "Отправка…" : "Получить расчёт"}
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
