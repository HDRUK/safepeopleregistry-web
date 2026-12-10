"use client";

import FormModal from "@/components/FormModal";
import { getAvailableDeclarationsQuery } from "@/services/declarations";
import {
  Box,
  Button,
  FormControl,
  FormHelperText,
  FormLabel,
  MenuItem,
  Select,
  Typography,
} from "@mui/material";
import { useQuery } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { useMemo, useState } from "react";

const NAMESPACE_TRANSLATION = "AddUserDeclarationModal";
const LABEL_ID = "add-user-declaration-custodian-label";
const ERROR_ID = "add-user-declaration-custodian-error";

export interface AddUserDeclarationModalProps {
  open: boolean;
  excludeCustodianIds: number[];
  onClose: () => void;
  onContinue: (custodianId: number) => void;
}

export default function AddUserDeclarationModal({
  open,
  excludeCustodianIds,
  onClose,
  onContinue,
}: AddUserDeclarationModalProps) {
  const t = useTranslations(NAMESPACE_TRANSLATION);
  const [custodianId, setCustodianId] = useState<number | "">("");
  const [showError, setShowError] = useState(false);

  const { data, isLoading } = useQuery(getAvailableDeclarationsQuery());

  const options = useMemo(
    () =>
      (data?.data || []).filter(
        ({ custodian_id }) => !excludeCustodianIds.includes(custodian_id)
      ),
    [data, excludeCustodianIds]
  );

  const handleContinue = () => {
    if (!custodianId) {
      setShowError(true);
      return;
    }

    onContinue(custodianId);
  };

  return (
    <FormModal
      open={open}
      onClose={onClose}
      isLoading={isLoading}
      heading={t("title")}
      sx={{ width: { md: 600 } }}>
      <Typography sx={{ mb: 3 }}>{t("description")}</Typography>
      <FormControl fullWidth error={showError} sx={{ mb: 3 }}>
        <FormLabel id={LABEL_ID} sx={{ mb: 1 }}>
          {t("custodianLabel")}
        </FormLabel>
        <Select<number | "">
          value={custodianId}
          displayEmpty
          disabled={!options.length}
          onChange={e => {
            setCustodianId(e.target.value as number | "");
            setShowError(false);
          }}
          renderValue={value =>
            value
              ? options.find(({ custodian_id }) => custodian_id === value)
                  ?.custodian_name
              : t("custodianPlaceholder")
          }
          SelectDisplayProps={{
            "aria-labelledby": LABEL_ID,
            ...(showError && { "aria-describedby": ERROR_ID }),
          }}>
          {options.map(({ custodian_id, custodian_name }) => (
            <MenuItem key={custodian_id} value={custodian_id}>
              {custodian_name}
            </MenuItem>
          ))}
        </Select>
        {showError && (
          <FormHelperText id={ERROR_ID}>
            {t("custodianRequired")}
          </FormHelperText>
        )}
        {!isLoading && !options.length && (
          <FormHelperText>{t("noneAvailable")}</FormHelperText>
        )}
      </FormControl>
      <Box sx={{ display: "flex", gap: 3 }}>
        <Button variant="contained" onClick={handleContinue}>
          {t("submit")}
        </Button>
        <Button variant="outlined" onClick={onClose}>
          {t("cancel")}
        </Button>
      </Box>
    </FormModal>
  );
}
