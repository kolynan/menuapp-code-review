import { useMemo, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";

export function useHelpRequests({
  partner,
  currentTableId,
  t,
  toast,
  isRateLimitError,
  saveTableSelection,
}) {
  // Help / ServiceRequest state
  const [isHelpModalOpen, setIsHelpModalOpen] = useState(false);
  const [selectedHelpType, setSelectedHelpType] = useState("call_waiter");
  const [helpComment, setHelpComment] = useState("");
  const [isSendingHelp, setIsSendingHelp] = useState(false);
  const [helpSubmitError, setHelpSubmitError] = useState(null);
  const [fabSuccess, setFabSuccess] = useState(false);

  const tableRequestsErrRef = useRef(null); // P0-5: track polling errors

  // Poll active requests for table (FAB status) - P0-5: smart retry with ref
  const { data: tableRequests } = useQuery({
    queryKey: ["tableRequests", partner?.id, currentTableId],
    enabled: !!partner?.id && !!currentTableId,
    retry: false,
    refetchOnWindowFocus: false,
    refetchInterval: () => {
      const err = tableRequestsErrRef.current;
      if (err && isRateLimitError(err)) return 30000; // 30s pause on rate limit
      if (err) return 15000; // 15s on other errors
      return 5000; // normal polling
    },
    queryFn: async () => {
      try {
        const res = await base44.entities.ServiceRequest.filter({
          partner: partner.id,
          table: currentTableId,
        });
        tableRequestsErrRef.current = null;
        return res;
      } catch (err) {
        tableRequestsErrRef.current = err;
        throw err;
      }
    },
  });

  const hasActiveRequest = useMemo(() => {
    if (!tableRequests) return false;
    return tableRequests.some((r) => ["new", "in_progress"].includes(r.status));
  }, [tableRequests]);

  // Help / ServiceRequest handlers
  const handleOpenHelpModal = () => {
    setHelpSubmitError(null);
    setHelpComment("");
    setSelectedHelpType("call_waiter");
    setIsHelpModalOpen(true);
  };

  const handlePresetSelect = (type) => {
    setSelectedHelpType(type);
    setHelpComment("");
  };

  const submitHelpRequest = async () => {
    const targetTableId = currentTableId;
    if (!targetTableId) {
      setHelpSubmitError(t('error.help_table_required'));
      return;
    }

    if (partner?.id) saveTableSelection(partner.id, targetTableId);

    setIsSendingHelp(true);
    setHelpSubmitError(null);

    try {
      const requestData = {
        partner: partner.id,
        table: targetTableId,
        request_type: selectedHelpType,
        status: "new",
        comment: helpComment || undefined,
        source: "public",
      };

      await base44.entities.ServiceRequest.create(requestData);

      setIsHelpModalOpen(false);
      setHelpComment("");

      // P0-6: sonner toast
      toast.success(t('toast.request_sent'), { id: 'mm1' });
      setFabSuccess(true);

      setTimeout(() => {
        setFabSuccess(false);
      }, 3000);
    } catch (err) {
      console.error(err);
      setHelpSubmitError(t('error.request_failed'));
    } finally {
      setIsSendingHelp(false);
    }
  };

  return {
    isHelpModalOpen,
    setIsHelpModalOpen,
    selectedHelpType,
    helpComment,
    setHelpComment,
    isSendingHelp,
    helpSubmitError,
    fabSuccess,
    hasActiveRequest,
    handleOpenHelpModal,
    handlePresetSelect,
    submitHelpRequest,
  };
}