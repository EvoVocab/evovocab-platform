import {
  Badge,
  Button,
  buttonVariants,
  Card,
  CardContent,
  CardHeader,
  Separator,
  cn,
} from '@evovocab/ui';
import { useGetVocab } from '@/features/vocab/hooks/use-get-vocab';
import { Link, useParams } from '@tanstack/react-router';
import {
  ArrowLeft,
  ArrowUpRight,
  BookOpen,
  Check,
  Copy,
  Layers,
  Quote,
  Volume2,
} from 'lucide-react';
import { useState } from 'react';
import type { CefrLevel } from '@/features/vocab/type';
import { toast } from 'sonner';
import { useRelatedVocabs } from '@/features/vocab/hooks/use-related-vocabs';

const CEFR_BADGE_STYLES: Record<CefrLevel, string> = {
  A1: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/20',
  A2: 'bg-teal-500/15 text-teal-700 dark:text-teal-400 border-teal-500/20',
  B1: 'bg-sky-500/15 text-sky-700 dark:text-sky-400 border-sky-500/20',
  B2: 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-400 border-indigo-500/20',
  C1: 'bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/20',
  C2: 'bg-rose-500/15 text-rose-700 dark:text-rose-400 border-rose-500/20',
};

function speakText(text: string, lang: 'en-GB' | 'en-US') {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = lang;
  utterance.rate = 0.95;
  window.speechSynthesis.speak(utterance);
}

function VocabDetail() {
  const { id } = useParams({ from: '/_main/vocab/$id/' });
  const { data: vocab } = useGetVocab({ id: Number(id) });
  const { data: relatedVocabs = [] } = useRelatedVocabs({ currentVocab: vocab });
  const [copied, setCopied] = useState(false);

  const handleCopyWord = async (word: string) => {
    await navigator.clipboard.writeText(word);
    toast.info('Đã sao chép từ vựng vào bộ nhớ tạm', {
      description: word,
    });
    setCopied(true);
    setTimeout(() => {
      setCopied(false);
    }, 1500);
  };

  if (!vocab) {
    return (
      <div className="col-span-full mx-auto flex w-full max-w-3xl flex-col items-center justify-center gap-4 py-16 text-center">
        <p className="text-muted-foreground text-base">
          Không tìm thấy từ vựng với mã <span className="text-foreground font-semibold">#{id}</span>
          .
        </p>
        <Link className={buttonVariants({ variant: 'link' })} to="/">
          <ArrowLeft className="mr-2 size-4" />
          Quay lại tra cứu
        </Link>
      </div>
    );
  }

  return (
    <div className="col-span-full mx-auto w-full max-w-3xl space-y-6 py-6 sm:space-y-8 sm:py-10">
      <div className="space-y-4 sm:space-y-6">
        <div className="flex items-center justify-between gap-2">
          <Link className={cn(buttonVariants({ size: 'sm', variant: 'link' }), '-ml-2.5')} to="/">
            <ArrowLeft className="mr-1.5 size-4" />
            Quay lại
          </Link>

          <span className="text-muted-foreground font-mono text-xs">ID #{vocab.id}</span>
        </div>

        <Card className="overflow-hidden">
          <CardHeader className="space-y-4 pb-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0 space-y-1.5">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h1 className="text-3xl font-bold tracking-tight wrap-break-word sm:text-4xl">
                    {vocab.word}
                  </h1>
                  <Button
                    aria-label="Sao chép từ vựng"
                    size="icon-xs"
                    type="button"
                    variant="ghost"
                    onClick={() => {
                      if (vocab.word) {
                        void handleCopyWord(vocab.word);
                      }
                    }}
                  >
                    {copied ? (
                      <Check className="text- size-4" />
                    ) : (
                      <Copy className="text-muted-foreground size-4" />
                    )}
                  </Button>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <Badge className="font-normal italic" variant="outline">
                    {vocab.partOfSpeech}
                  </Badge>
                  <Badge
                    variant="secondary"
                    className={cn(
                      'border font-semibold',
                      (vocab.cefrLevel
                        ? CEFR_BADGE_STYLES[vocab.cefrLevel as CefrLevel]
                        : undefined) ?? CEFR_BADGE_STYLES.A1,
                    )}
                  >
                    CEFR {vocab.cefrLevel}
                  </Badge>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-1 sm:gap-3">
              {vocab.ipaUk && (
                <div className="border-border bg-muted/40 flex items-center gap-2 rounded-lg border px-3 py-1.5">
                  <span className="bg-background text-muted-foreground rounded px-1.5 py-0.5 text-[11px] font-semibold">
                    UK
                  </span>
                  <span className="font-mono text-sm">{vocab.ipaUk}</span>
                  <Button
                    aria-label="Nghe phát âm Anh - Anh"
                    size="icon-xs"
                    type="button"
                    variant="ghost"
                    onClick={() => {
                      speakText(vocab.word ?? '', 'en-GB');
                    }}
                  >
                    <Volume2 className="size-3.5" />
                  </Button>
                </div>
              )}

              {vocab.ipaUs && (
                <div className="border-border bg-muted/40 flex items-center gap-2 rounded-lg border px-3 py-1.5">
                  <span className="bg-background text-muted-foreground rounded px-1.5 py-0.5 text-[11px] font-semibold">
                    US
                  </span>
                  <span className="font-mono text-sm">{vocab.ipaUs}</span>
                  <Button
                    aria-label="Nghe phát âm Anh - Mỹ"
                    size="icon-xs"
                    type="button"
                    variant="ghost"
                    onClick={() => {
                      vocab.word && speakText(vocab.word, 'en-US');
                    }}
                  >
                    <Volume2 className="size-3.5" />
                  </Button>
                </div>
              )}
            </div>
          </CardHeader>

          <Separator />

          <CardContent className="space-y-6 pt-6">
            <section className="space-y-2.5">
              <div className="text-muted-foreground flex items-center gap-1.5 text-xs font-medium tracking-wider uppercase">
                <BookOpen className="size-3.5" />
                <span>Nghĩa & Định nghĩa</span>
              </div>

              <p className="text-primary text-xl font-semibold sm:text-2xl">{vocab.meaningVi}</p>

              <p className="text-foreground/90 text-sm leading-relaxed sm:text-base">
                {vocab.definitionEn}
              </p>
            </section>

            {(vocab.exampleEn || vocab.exampleVi) && (
              <section className="space-y-2.5">
                <div className="text-muted-foreground flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-xs font-medium tracking-wider uppercase">
                    <Quote className="size-3.5" />
                    <span>Ví dụ minh họa</span>
                  </div>

                  {vocab.exampleEn && (
                    <Button
                      className="h-7 gap-1.5 px-2 text-xs"
                      size="sm"
                      type="button"
                      variant="ghost"
                      onClick={() => {
                        speakText(vocab.exampleEn ?? '', 'en-US');
                      }}
                    >
                      <Volume2 className="size-3.5" />
                      Nghe câu mẫu
                    </Button>
                  )}
                </div>

                <div className="border-primary/40 bg-muted/40 space-y-1.5 rounded-r-lg border-l-4 p-4">
                  {vocab.exampleEn && (
                    <p className="text-foreground text-sm leading-relaxed font-medium sm:text-base">
                      "{vocab.exampleEn}"
                    </p>
                  )}
                  {vocab.exampleVi && (
                    <p className="text-muted-foreground text-xs leading-relaxed sm:text-sm">
                      {vocab.exampleVi}
                    </p>
                  )}
                </div>
              </section>
            )}
          </CardContent>
        </Card>
      </div>

      {relatedVocabs.length > 0 && (
        <section className="space-y-3">
          <div className="text-muted-foreground flex items-center gap-1.5 text-xs font-medium tracking-wider uppercase">
            <Layers className="size-3.5" />
            <span>Từ vựng liên quan</span>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {relatedVocabs.map((item) => {
              const phonetic = item.ipaUk || item.ipaUs;

              return (
                <Link
                  key={item.id}
                  className="border-border bg-card hover:border-primary/40 hover:bg-accent/40 group flex items-center justify-between gap-3 rounded-xl border p-3.5 transition-colors"
                  params={{ id: String(item.id) }}
                  to="/vocab/$id"
                >
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
                      <span className="group-hover:text-primary font-semibold transition-colors">
                        {item.word}
                      </span>
                      {phonetic && (
                        <span className="text-muted-foreground font-mono text-xs">{phonetic}</span>
                      )}
                      <span className="text-muted-foreground text-xs italic">
                        ({item.partOfSpeech})
                      </span>
                    </div>
                    <p className="text-muted-foreground truncate text-xs">{item.meaningVi}</p>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    {item.cefrLevel && (
                      <Badge
                        variant="secondary"
                        className={cn(
                          'border px-1.5 text-[11px] font-semibold',
                          CEFR_BADGE_STYLES[item.cefrLevel as CefrLevel],
                        )}
                      >
                        {item.cefrLevel}
                      </Badge>
                    )}
                    <ArrowUpRight className="text-muted-foreground group-hover:text-foreground size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}

export { VocabDetail };
