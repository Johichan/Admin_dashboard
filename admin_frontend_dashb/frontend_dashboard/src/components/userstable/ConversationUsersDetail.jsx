import UserDetailTable from "../UserDetailTable";
import { MessageSquare } from "lucide-react";
import { getConversationUsersByDate, getConversationUsersByRange } from "../../api";

export default function ConversationUsersDetail(props) {
  return (
    <UserDetailTable
      title="Conversation Users"
      icon={MessageSquare}
      iconClasses="bg-blue-100 text-blue-600"
      highlightColor="blue"
      apiCall={{
        daily: getConversationUsersByDate,
        range: getConversationUsersByRange
      }}
      {...props}
    />
  );
}