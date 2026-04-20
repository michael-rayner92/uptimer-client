"use client";

import { FC } from "react";
import PageLoader from "@/components/PageLoader";
import ContactForm from "../../../components/ContactForm";
import { useContactGroupEdit } from "../../../hooks/useContactGroup";

interface EditContactGroupProps {
  params: {
    contactId: string;
  };
}

const EditContact: FC<EditContactGroupProps> = ({ params }) => {
  const { contactId } = params;

  const {
    isPending,
    emails,
    itemInput,
    notificationGroup,
    setEmails,
    setItemInput,
    setNotificationGroup,
    onHandleSubmit,
  } = useContactGroupEdit(contactId);

  return (
    <>
      {isPending ? (
        <PageLoader />
      ) : (
        <ContactForm
          label="Edit Group"
          emails={emails}
          itemInput={itemInput}
          notificationGroup={notificationGroup}
          setEmails={setEmails}
          setItemInput={setItemInput}
          setNotificationGroup={setNotificationGroup}
          onFormHandler={onHandleSubmit}
        />
      )}
    </>
  );
};

export default EditContact;
