import React from "react";
import { Loader2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

export default function BindingScreen() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-6">
      <Card className="max-w-md w-full border-slate-200 shadow-sm">
        <CardContent className="p-7 text-center space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100">
            <Loader2 className="h-6 w-6 animate-spin text-slate-500" />
          </div>
          <div className="space-y-2">
            <div className="text-xl font-bold text-slate-900">{'\u0410\u043A\u0442\u0438\u0432\u0430\u0446\u0438\u044F \u0441\u0441\u044B\u043B\u043A\u0438'}</div>
            <div className="text-sm leading-6 text-slate-600">{'\u041F\u0440\u0438\u0432\u044F\u0437\u044B\u0432\u0430\u0435\u043C \u0441\u0441\u044B\u043B\u043A\u0443 \u043A \u044D\u0442\u043E\u043C\u0443 \u0443\u0441\u0442\u0440\u043E\u0439\u0441\u0442\u0432\u0443.'}</div>
            <div className="text-xs leading-5 text-slate-500">{'\u041E\u0431\u044B\u0447\u043D\u043E \u044D\u0442\u043E \u0437\u0430\u043D\u0438\u043C\u0430\u0435\u0442 \u043D\u0435\u0441\u043A\u043E\u043B\u044C\u043A\u043E \u0441\u0435\u043A\u0443\u043D\u0434.'}</div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
