import React from 'react';
import { BrandLogoBackgroundWhite } from '@evovocab/ui';
import { useActuatorHealth } from '@/features/actuator/hooks/use-actuator-health';
import { VocabSearchBox } from '@/features/vocab/components/vocab-search-box';
import type { Vocabulary } from '@evovocab/shared-api';
import { useNavigate } from '@tanstack/react-router';

function Home() {
  const { data } = useActuatorHealth();
  const navigate = useNavigate();

  React.useEffect(() => {
    if (data) {
      console.log('Actuator Health:', data);
    }
  }, [data]);

  const handleSelectWord = (item: Vocabulary) => {
    void navigate({
      to: '/vocab/$id',
      params: { id: String(item.id) },
    });
  };

  return (
    <div className="col-span-4 flex flex-col items-center gap-8 py-8 sm:col-start-2 sm:py-8 lg:col-span-6 lg:col-start-4 lg:pt-24 lg:pb-12">
      <div className="flex flex-col items-center gap-3 text-center">
        <BrandLogoBackgroundWhite className="h-20 w-auto rounded-full shadow-sm sm:h-24" />
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl" data-testid="home-page">
          {import.meta.env.VITE_APP_TITLE}
        </h1>
        <p className="text-muted-foreground max-w-lg text-sm sm:text-base">
          Tra cứu từ vựng nhanh, hiểu sâu ngữ cảnh và lưu trữ lộ trình ghi nhớ của riêng bạn.
        </p>
      </div>
      <VocabSearchBox handleSelectWord={handleSelectWord} />
    </div>
  );
}

export default Home;
