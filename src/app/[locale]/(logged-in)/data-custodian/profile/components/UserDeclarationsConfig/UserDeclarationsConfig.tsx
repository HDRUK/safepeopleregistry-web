"use client";

import { useFeatures } from "@/components/FeatureProvider";
import Form from "@/components/Form";
import Guidance from "@/components/Guidance";
import LoadingWrapper from "@/components/LoadingWrapper";
import { Message } from "@/components/Message";
import yup from "@/config/yup";
import { useAlertModal } from "@/context/AlertModalProvider/AlertModalProvider";
import { useStore } from "@/data/store";
import useIsCustodianAdmin from "@/hooks/useIsCustodianAdmin";
import { mockedCustodianDeclarationGuidanceProps } from "@/mocks/data/cms";
import {
  PageBody,
  PageColumnBody,
  PageColumnDetails,
  PageColumns,
  PageSection,
} from "@/modules";
import {
  CustodianDeclaration,
  DeclarationType,
  getCustodianDeclarationQuery,
  PutCustodianDeclarationPayload,
  putCustodianDeclarationQuery,
} from "@/services/declarations";
import {
  Box,
  Button,
  Checkbox,
  FormControl,
  FormControlLabel,
  FormHelperText,
  FormLabel,
  MenuItem,
  Radio,
  RadioGroup,
  Select,
  Stack,
  TextField,
} from "@mui/material";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { notFound } from "next/navigation";
import { useMemo } from "react";
import { Controller } from "react-hook-form";
import PdfDeclarationField from "./PdfDeclarationField";

const NAMESPACE_TRANSLATION = "CustodianDeclarationConfig";
const INDEFINITE = "indefinite";
const VALIDITY_OPTIONS = [
  { value: INDEFINITE, tKey: "validityIndefinite" },
  { value: "6", tKey: "validity6" },
  { value: "12", tKey: "validity12" },
  { value: "24", tKey: "validity24" },
  { value: "36", tKey: "validity36" },
];
const BODY_ID = "user-declaration-body";
const BODY_HELP_ID = "user-declaration-body-help";
const VALIDITY_LABEL_ID = "user-declaration-validity-label";

interface DeclarationFormValues {
  type: DeclarationType;
  body: string;
  file_id: number | null;
  validity: string;
  requires_manual_check: boolean;
}

const toFormValues = (
  declaration?: CustodianDeclaration | null
): DeclarationFormValues => {
  const version = declaration?.current_version;

  return {
    type: version?.type || DeclarationType.EMBEDDED,
    body: version?.body || "",
    file_id: version?.file?.id ?? null,
    validity:
      declaration?.validity_months != null
        ? String(declaration.validity_months)
        : INDEFINITE,
    requires_manual_check: !!declaration?.requires_manual_check,
  };
};

const toPayload = ({
  type,
  body,
  file_id,
  validity,
  requires_manual_check,
}: DeclarationFormValues): PutCustodianDeclarationPayload => ({
  type,
  ...(type === DeclarationType.EMBEDDED
    ? { body }
    : { file_id: file_id as number }),
  validity_months: validity === INDEFINITE ? null : Number(validity),
  requires_manual_check,
});

export default function UserDeclarationsConfig() {
  const t = useTranslations(NAMESPACE_TRANSLATION);
  const { isUserDeclarationsEnabled } = useFeatures();
  const { showAlert, hideAlert } = useAlertModal();
  const queryClient = useQueryClient();
  const custodianId = useStore(state => state.getCustodian()?.id);
  const isAdmin = useIsCustodianAdmin();
  const readOnly = !isAdmin;

  const {
    data: declarationData,
    isLoading,
    isError,
  } = useQuery({
    ...getCustodianDeclarationQuery(custodianId),
    enabled: !!custodianId && !!isUserDeclarationsEnabled,
  });

  const { mutateAsync: saveDeclaration, isPending: isSaving } = useMutation(
    putCustodianDeclarationQuery(custodianId)
  );

  const declaration = declarationData?.data;
  const defaultValues = useMemo(() => toFormValues(declaration), [declaration]);

  const schema = useMemo(
    () =>
      yup.object().shape({
        type: yup
          .mixed<DeclarationType>()
          .oneOf(Object.values(DeclarationType))
          .required(),
        body: yup
          .string()
          .default("")
          .when("type", {
            is: DeclarationType.EMBEDDED,
            then: schema => schema.trim().required(t("bodyRequired")),
          }),
        file_id: yup
          .number()
          .nullable()
          .default(null)
          .when("type", {
            is: DeclarationType.PDF,
            then: schema => schema.required(t("pdfRequired")),
          }),
        validity: yup.string().required(),
        requires_manual_check: yup.boolean().required(),
      }) as yup.ObjectSchema<DeclarationFormValues>,
    [t]
  );

  const handleSubmit = async (values: DeclarationFormValues) => {
    try {
      await saveDeclaration(toPayload(values));
    } catch {
      showAlert({
        severity: "error",
        text: t("saveError"),
        confirmButtonText: t("okButton"),
        onConfirm: async () => {
          hideAlert();
        },
      });

      return;
    }

    // The manual check is created or disabled by the API on save.
    queryClient.invalidateQueries({
      queryKey: ["getCustodianDeclaration", custodianId],
    });
    queryClient.invalidateQueries({
      queryKey: ["getCustodianValidationChecks"],
    });

    showAlert({
      severity: "success",
      text: t("saveSuccess"),
      confirmButtonText: t("okButton"),
      onConfirm: async () => {
        hideAlert();
      },
    });
  };

  if (!isUserDeclarationsEnabled) {
    notFound();
  }

  return (
    <PageColumns>
      <PageColumnBody size={{ lg: 8 }}>
        <PageBody>
          <PageSection heading={t("heading")}>
            <LoadingWrapper variant="basic" loading={isLoading}>
              {isError && (
                <Message severity="error" sx={{ mb: 3 }}>
                  {t("loadError")}
                </Message>
              )}
              {readOnly && (
                <Message severity="info" sx={{ mb: 3 }}>
                  {t("readOnly")}
                </Message>
              )}
              <Form<DeclarationFormValues>
                key={declaration ? `declaration-${declaration.id}` : "new"}
                schema={schema}
                defaultValues={defaultValues}
                onSubmit={handleSubmit}
                disabled={readOnly}>
                {({ control, watch }) => {
                  const type = watch("type");

                  return (
                    <Stack spacing={3}>
                      <Controller
                        name="type"
                        control={control}
                        render={({ field }) => (
                          <FormControl component="fieldset">
                            <FormLabel component="legend">
                              {t("typeLabel")}
                            </FormLabel>
                            <RadioGroup
                              name={field.name}
                              value={field.value}
                              onChange={field.onChange}>
                              <FormControlLabel
                                value={DeclarationType.EMBEDDED}
                                control={<Radio />}
                                label={t("typeEmbedded")}
                                disabled={field.disabled}
                              />
                              <FormControlLabel
                                value={DeclarationType.PDF}
                                control={<Radio />}
                                label={t("typePdf")}
                                disabled={field.disabled}
                              />
                            </RadioGroup>
                          </FormControl>
                        )}
                      />

                      {type === DeclarationType.PDF ? (
                        <PdfDeclarationField
                          custodianId={custodianId as number}
                          savedVersion={
                            declaration?.current_version?.type ===
                            DeclarationType.PDF
                              ? declaration.current_version
                              : null
                          }
                          readOnly={readOnly}
                        />
                      ) : (
                        <Controller
                          name="body"
                          control={control}
                          render={({ field, fieldState: { error } }) => (
                            <FormControl error={!!error} fullWidth>
                              <FormLabel htmlFor={BODY_ID} sx={{ pb: 0.5 }}>
                                {t("bodyLabel")}
                              </FormLabel>
                              <TextField
                                {...field}
                                inputRef={field.ref}
                                id={BODY_ID}
                                multiline
                                minRows={8}
                                maxRows={20}
                                error={!!error}
                                slotProps={{
                                  htmlInput: {
                                    "aria-describedby": BODY_HELP_ID,
                                  },
                                }}
                              />
                              <FormHelperText id={BODY_HELP_ID}>
                                {error?.message || t("bodyHelp")}
                              </FormHelperText>
                            </FormControl>
                          )}
                        />
                      )}

                      <Controller
                        name="validity"
                        control={control}
                        render={({ field }) => (
                          <FormControl sx={{ maxWidth: 347 }}>
                            <FormLabel id={VALIDITY_LABEL_ID} sx={{ pb: 0.5 }}>
                              {t("validityLabel")}
                            </FormLabel>
                            <Select
                              name={field.name}
                              value={field.value}
                              onChange={field.onChange}
                              onBlur={field.onBlur}
                              disabled={field.disabled}
                              SelectDisplayProps={{
                                "aria-labelledby": VALIDITY_LABEL_ID,
                              }}>
                              {VALIDITY_OPTIONS.map(({ value, tKey }) => (
                                <MenuItem key={value} value={value}>
                                  {t(tKey)}
                                </MenuItem>
                              ))}
                            </Select>
                          </FormControl>
                        )}
                      />

                      <Controller
                        name="requires_manual_check"
                        control={control}
                        render={({ field }) => (
                          <FormControlLabel
                            control={
                              <Checkbox
                                name={field.name}
                                checked={!!field.value}
                                onChange={e => field.onChange(e.target.checked)}
                                disabled={field.disabled}
                              />
                            }
                            label={t("manualCheckLabel")}
                          />
                        )}
                      />

                      {!readOnly && (
                        <Box
                          sx={{ display: "flex", justifyContent: "flex-end" }}>
                          <Button
                            type="submit"
                            variant="contained"
                            loading={isSaving}>
                            {t("save")}
                          </Button>
                        </Box>
                      )}
                    </Stack>
                  );
                }}
              </Form>
            </LoadingWrapper>
          </PageSection>
        </PageBody>
      </PageColumnBody>
      <PageColumnDetails size={{ lg: 4 }}>
        <Guidance
          {...mockedCustodianDeclarationGuidanceProps}
          isCollapsible={false}
          infoWidth="100%"
        />
      </PageColumnDetails>
    </PageColumns>
  );
}
