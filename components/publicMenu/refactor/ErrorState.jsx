import React from "react";
import { AlertCircle } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function ErrorState({ onRetry, t }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
      <Card className="w-full max-w-md text-center p-6">
        <AlertCircle className="w-8 h-8 text-red-500 mx-auto mb-2" />
        <p className="text-slate-600">{t('error.loading_menu')}</p>
        <Button onClick={onRetry} className="mt-4">
          {t('common.retry')}
        </Button>
      </Card>
    </div>
  );
}