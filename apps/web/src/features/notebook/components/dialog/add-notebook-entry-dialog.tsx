import * as React from 'react';
import {
  Button,
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  MultiSelectFilter,
  InputGroup,
  InputGroupInput,
  InputGroupAddon,
  InputGroupButton,
} from '@evovocab/ui';
import { normalizeSearchKeyword } from '@evovocab/shared-utils';
import type { VocabBankItem } from '../../type';
import type { CefrLevel } from '@/features/vocab/type';
import type { Filter } from '../../hooks/use-get-notebook-vocab-banks';
import { NotebookVocabBankList } from '../notebook-vocab-bank-list';
import { Search, X } from 'lucide-react';

const CEFR_OPTIONS: Array<CefrLevel> = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

interface AddNotebookEntryProps {
  open: boolean;
  pageSize?: number;
  isSaving?: boolean;
  onOpenChange: (open: boolean) => void;
  onSave?: (id: VocabBankItem['id']) => Promise<void> | void;
}

function AddNotebookEntry({
  open,
  pageSize,
  isSaving,
  onOpenChange,
  onSave,
}: AddNotebookEntryProps) {
  const [draftKeyword, setDraftKeyword] = React.useState('');
  const [draftCefr, setDraftCefr] = React.useState<Array<CefrLevel>>([]);

  const [appliedFilters, setApplied] = React.useState<Filter>({
    keyword: '',
    cefrLevels: [],
  });

  const handleSearch = (event: React.FormEvent) => {
    event.preventDefault();
    setApplied({
      keyword: normalizeSearchKeyword(draftKeyword),
      cefrLevels: draftCefr,
    });
  };

  const handleReset = () => {
    setDraftKeyword('');
    setDraftCefr([]);
    setApplied({ keyword: '', cefrLevels: [] });
  };

  const handleSaveClick = async (id: VocabBankItem['id']) => {
    await onSave?.(id);
  };

  const handleOpenChange = (nextOpen: boolean) => {
    if (isSaving && !nextOpen) return;
    onOpenChange(nextOpen);
  };

  return (
    <Dialog disablePointerDismissal={isSaving} open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="flex max-h-[90dvh] w-[calc(100%-1.5rem)] max-w-none flex-col gap-4 overflow-hidden p-4 sm:w-full sm:max-w-2xl sm:p-6 lg:max-w-4xl">
        <DialogHeader className="shrink-0 text-left">
          <DialogTitle>Thêm từ vựng vào sổ tay</DialogTitle>
          <DialogDescription>Chọn từ vựng từ kho chung</DialogDescription>
        </DialogHeader>

        <form className="flex shrink-0 flex-col gap-2.5" onSubmit={handleSearch}>
          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="flex min-w-0 flex-1 gap-2">
              <InputGroup className="min-w-0 flex-1">
                <InputGroupInput
                  aria-label="Tìm từ tiếng Anh cần thêm"
                  className="text-sm"
                  maxLength={100}
                  placeholder="Nhập từ tiếng Anh cần thêm..."
                  value={draftKeyword}
                  onChange={(event) => {
                    setDraftKeyword(event.target.value);
                  }}
                />
                <InputGroupAddon align="inline-start">
                  <Search className="size-4" />
                </InputGroupAddon>
                {draftKeyword && (
                  <InputGroupAddon align="inline-end">
                    <InputGroupButton
                      aria-label="Xóa từ khóa"
                      size="icon-xs"
                      type="button"
                      variant="ghost"
                      onClick={() => {
                        setDraftKeyword('');
                      }}
                    >
                      <X className="size-3.5" />
                    </InputGroupButton>
                  </InputGroupAddon>
                )}
              </InputGroup>
            </div>

            <div className="grid grid-cols-2 gap-2 sm:flex sm:shrink-0">
              <Button disabled={isSaving} type="button" variant="outline" onClick={handleReset}>
                Đặt lại
              </Button>
              <Button disabled={isSaving} type="submit">
                Tìm kiếm
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <MultiSelectFilter
              label="Cấp độ CEFR"
              options={CEFR_OPTIONS.map((c) => ({ value: c, label: c }))}
              selected={draftCefr}
              onChange={setDraftCefr}
            />
          </div>
        </form>

        <NotebookVocabBankList
          filter={appliedFilters}
          pageSize={pageSize}
          onResetFilter={handleReset}
          onSave={handleSaveClick}
        />

        <DialogFooter className="shrink-0">
          <Button
            className="w-full sm:w-auto"
            disabled={isSaving}
            type="button"
            onClick={() => {
              onOpenChange(false);
            }}
          >
            Xong
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export { AddNotebookEntry };
