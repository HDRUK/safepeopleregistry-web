import { useFeatures } from "@/components/FeatureProvider";
import { useStore } from "@/data/store";
import { Box, Paper, Typography } from "@mui/material";
import { useQuery } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import ActionValidationLogComment from "../../components/ActionValidationLogComment";
import ViewMore from "../../components/ViewMore";
import { getValidationLogCommentsQuery } from "../../services/validation_logs";
import { ValidationLog } from "../../types/logs";
import ActionValidationMakeDecision from "../ActionValidationMakeDecision";
import UserDeclarationCheckStatus, {
  USER_DECLARATION_CHECK_NAME,
  UserDeclarationCheckChip,
} from "../UserDeclarationCheckStatus";

const NAMESPACE_TRANSLATION_DECLARATION = "UserDeclarationCheckStatus";

interface ActionsPanelValidationCheckProps {
  log: ValidationLog;
  onAction?: () => void;
  disabled?: boolean;
}

export default function ActionsPanelValidationCheck({
  log,
  onAction,
  disabled,
}: ActionsPanelValidationCheckProps) {
  const tDeclaration = useTranslations(NAMESPACE_TRANSLATION_DECLARATION);
  const { isUserDeclarationsEnabled } = useFeatures();
  const { custodianId, projectUserRegistryId } = useStore(store => ({
    custodianId: store.getCustodian()?.id,
    projectUserRegistryId: store.getCurrentProjectUser()?.registry?.id,
  }));

  const isDeclarationCheck =
    log.validation_check?.name === USER_DECLARATION_CHECK_NAME;
  const showDeclarationStatus = isDeclarationCheck && isUserDeclarationsEnabled;
  const registryId = log.tertiary_entity_type?.endsWith("Registry")
    ? log.tertiary_entity_id
    : projectUserRegistryId;

  const { data: comments, refetch: refetchComments } = useQuery({
    ...getValidationLogCommentsQuery(log.id),
    enabled: !!log.id,
    initialData: {
      data: log?.comments || [],
      message: "",
      status: 200,
    },
  });

  return (
    <Paper
      key={log.id}
      elevation={0}
      sx={{
        background: "#fff",
        p: 2,
        borderRadius: 2,
      }}>
      <Box
        sx={{
          display: "flex",
          gap: 1.5,
          alignItems: "flex-start",
          mb: showDeclarationStatus ? 0.5 : 2,
        }}>
        <Typography variant="h5" sx={{ flex: 1 }}>
          {isDeclarationCheck
            ? tDeclaration("question")
            : log.validation_check.description}
        </Typography>
        {showDeclarationStatus && (
          <UserDeclarationCheckChip
            custodianId={custodianId}
            registryId={registryId}
          />
        )}
      </Box>
      {showDeclarationStatus && (
        <Box sx={{ mb: 2 }}>
          <UserDeclarationCheckStatus
            custodianId={custodianId}
            registryId={registryId}
          />
        </Box>
      )}

      <ViewMore collapseNumRows={2}>
        {comments?.data
          ?.sort(
            (a, b) =>
              new Date(b.updated_at).getTime() -
              new Date(a.updated_at).getTime()
          )
          .map(comment => (
            <div key={comment.id}>
              <ActionValidationLogComment comment={comment} />
            </div>
          ))}
      </ViewMore>
      <ActionValidationMakeDecision
        disabled={disabled}
        log={log}
        onAction={async () => {
          await refetchComments();
          onAction?.();
        }}
      />
    </Paper>
  );
}
