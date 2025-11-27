import UserDetailTable from "../UserDetailTable";
import { BookOpen } from "lucide-react";
import { getJournalingUsersByDate, getJournalingUsersByRange } from "../../api";

export default function JournalingUsersDetail(props) {
  return (
    <UserDetailTable
      title="Journaling Users"
      icon={BookOpen}
      iconClasses="bg-orange-100 text-orange-600"
      highlightColor="orange"
      apiCall={{
        daily: getJournalingUsersByDate,
        range: getJournalingUsersByRange
      }}
      {...props}
    />
  );
}