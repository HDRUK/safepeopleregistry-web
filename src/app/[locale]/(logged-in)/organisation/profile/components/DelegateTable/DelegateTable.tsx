import { ActionMenu } from "@/components/ActionMenu";
import DecoupleDelegate from "@/components/DecoupleDelegate";
import ErrorMessage from "@/components/ErrorMessage";
import FormModal from "@/components/FormModal";
import Table from "@/components/Table";
import { useStore } from "@/data/store";
import { PageSection } from "@/modules";
import { UsersResponse } from "@/services/users";
import { User } from "@/types/application";
import { ResponseJson } from "@/types/requests";
import { getName, getTeamMemberAccountStatus } from "@/utils/application";
import { formatShortDate } from "@/utils/date";
import { canRemoveDelegate } from "@/utils/organisationRole";
import { Box, Button } from "@mui/material";
import { UseQueryResult } from "@tanstack/react-query";
import { CellContext, ColumnDef } from "@tanstack/react-table";
import { useTranslations } from "next-intl";
import { useState } from "react";
import EditDelegate, { EditDelegateModal } from "../EditDelegate";
import InviteDelegateForm from "../InviteDelegateForm";
import ChipStatus from "@/components/ChipStatus";
import { StatusCategory } from "@/consts/status";

const NAMESPACE_TRANSLATION_PROFILE = "ProfileOrganisation";

const DelegateTable = ({
  refetch,
  data,
  isLoading,
  isError,
}: UseQueryResult<ResponseJson<UsersResponse>, Error>) => {
  const tProfile = useTranslations(NAMESPACE_TRANSLATION_PROFILE);
  const { me, organisation } = useStore(state => ({
    me: state.getUser(),
    organisation: state.config.organisation,
  }));

  const canRemove = (delegate: User) =>
    !!me && !!organisation && canRemoveDelegate(me, organisation, delegate);

  const [openInviteModal, setOpenInviteModal] = useState<boolean>(false);
  const [editingDelegate, setEditingDelegate] = useState<User | null>(null);
  const [openEditModal, setOpenEditModal] = useState<boolean>(false);

  const renderAccountStatus = (accountStatus?: string | null) => (
    <Box sx={{ display: "flex", justifyContent: "center" }}>
      <ChipStatus
        status={getTeamMemberAccountStatus(accountStatus)}
        statusCategory={StatusCategory.TEAM_MEMBER}
      />
    </Box>
  );

  const renderActions = (info: CellContext<User, unknown>) => (
    <ActionMenu>
      {({ handleClose }) => [
        <EditDelegate
          key="edit"
          user={info.row.original}
          onClick={user => {
            handleClose();

            setEditingDelegate(user);
            setOpenEditModal(true);
          }}
        />,
        ...(canRemove(info.row.original)
          ? [
              <DecoupleDelegate
                key="decouple"
                user={info.row.original}
                onSuccess={refetch}
                namespace="DecoupleDelegates"
              />,
            ]
          : []),
      ]}
    </ActionMenu>
  );

  const columns: ColumnDef<User>[] = [
    {
      id: "name",
      header: "Delegate Name",
      cell: info => getName(info.row.original),
    },
    {
      id: "department",
      header: "Department",
      cell: info => info.row.original.departments?.[0]?.name,
    },
    {
      accessorKey: "email",
      header: "Professional email",
    },
    {
      accessorKey: "invite_status",
      header: "Account status",
      cell: info => renderAccountStatus(info.row.original.invite_status),
    },
    {
      accessorKey: "status_changed_at",
      header: "Status changed",
      cell: info => formatShortDate(info.getValue() as string),
    },
    {
      id: "actions",
      header: "",
      cell: renderActions,
    },
  ];

  return (
    <>
      <PageSection>
        <Table
          total={data?.data.length}
          data={data?.data || []}
          columns={columns}
          errorMessage={<ErrorMessage t={tProfile} tKey="getDelegatesError" />}
          queryState={{
            isLoading,
            isError: isError || data === undefined,
          }}
        />
      </PageSection>
      <PageSection>
        <Button variant="contained" onClick={() => setOpenInviteModal(true)}>
          {tProfile("inviteAnotherDelegate")}
        </Button>
        <FormModal
          heading={tProfile("InviteDelegate.heading")}
          open={openInviteModal}
          onClose={() => setOpenInviteModal(false)}>
          <InviteDelegateForm
            onCancel={() => setOpenInviteModal(false)}
            onSuccess={() => {
              setOpenInviteModal(false);
              refetch();
            }}
          />
        </FormModal>
      </PageSection>
      <EditDelegateModal
        user={editingDelegate}
        open={openEditModal}
        onClose={() => setOpenEditModal(false)}
        onSuccess={refetch}
      />
    </>
  );
};

export default DelegateTable;
