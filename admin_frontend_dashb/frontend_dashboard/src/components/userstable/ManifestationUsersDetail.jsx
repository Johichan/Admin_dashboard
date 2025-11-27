// src/components/analytics/ManifestationUsers.jsx
import UserDetailTable from "../UserDetailTable";
import { Sparkles } from "lucide-react";
import { 
  getManifestationUsersByDate, 
  getManifestationUsersByRange 
} from "../../api"; // Adjust path if needed

export default function ManifestationUsers(props) {
  return (
    <UserDetailTable
      {...props}
      title="Manifestation Users"
      icon={Sparkles}
      highlightColor="yellow"
      apiCall={{
        daily: (date) => getManifestationUsersByDate(date),           // passes date directly
        range: (startDate, endDate) => getManifestationUsersByRange(startDate, endDate)
      }}
      columns={[
        ["first_name", "First Name"],        // Change these to match your actual response keys
        ["last_name", "Last Name"],
        ["email", "Email"],
        ["country", "Country"],
        ["mobile", "Mobile"],
        ["manifestation_text", "Manifestation"],
        ["created_at", "Submitted On"]
      ]}
    />
  );
}