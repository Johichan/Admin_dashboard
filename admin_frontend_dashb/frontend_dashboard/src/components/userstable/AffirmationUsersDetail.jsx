import UserDetailTable from "../UserDetailTable";
import { Sparkles } from "lucide-react";
import { getAffirmationUsersByDate, getAffirmationUsersByRange } from "../../api";

export default function AffirmationUsersDetail(props) {
  return (
    <UserDetailTable
      {...props}
      title="Affirmation Users"
      icon={Sparkles}
      accentColor="purple"
      apiCall={{
        daily: getAffirmationUsersByDate
      }}
    />
  );
}
