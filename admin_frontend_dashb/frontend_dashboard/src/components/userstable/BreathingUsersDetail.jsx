import UserDetailTable from "../UserDetailTable";
import { Wind } from "lucide-react";
import { getBreathingUsersByDate, getBreathingUsersByRange } from "../../api";

export default function BreathingUsersDetail(props) {
  return (
    <UserDetailTable
      {...props}
      title="Breathing Users"
      icon={Wind}
      accentColor="blue"
      apiCall={{
        daily: getBreathingUsersByDate,
        range: getBreathingUsersByRange
      }}
    />
  );
}
