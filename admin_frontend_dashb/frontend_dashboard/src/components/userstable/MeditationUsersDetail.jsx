import UserDetailTable from "../UserDetailTable";
import { Brain } from "lucide-react";
import { getMeditationUsersByDate, getMeditationUsersByRange } from "../../api";

export default function MeditationUsersDetail(props) {
  return (
    <UserDetailTable
      {...props}
      title="Meditation Users"
      icon={Brain}
      accentColor="indigo"
      apiCall={{
        daily: getMeditationUsersByDate,
        range: getMeditationUsersByRange
      }}
    />
  );
}
