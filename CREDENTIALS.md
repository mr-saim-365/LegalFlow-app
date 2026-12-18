# LegalFlow: demo sign-in credentials

Concept Demonstration: Sample Data Only. Every person below is fictional. These accounts exist only for testing the demo.

Sign-in is switched on with `VITE_REQUIRE_LOGIN=true` (when the setting isn't set, it is on in `npm run dev` and off in builds). With it off, the app opens straight to the role switcher with no login, as the Team 4 spec requires for the QA link.

Each person has their own password. The code stores only SHA-256 hashes of the passwords, and this file is the only place they appear in plain text. If you push this file to a public repository, anyone can read these sample passwords.

## Firm team

Each team member sees only their own records in the firm views. The administrator account sees the whole firm and every view.

| Name | Role | Email | Password |
|---|---|---|---|
| Elena Marsh | Managing partner | `elena.marsh@ashfordlane.example` | `Cedar$4848` |
| James Okoro | Partner | `james.okoro@ashfordlane.example` | `Chestnut$4444` |
| Priya Desai | Senior associate | `priya.desai@ashfordlane.example` | `Larch!9393` |
| Thomas Reyes | Partner | `thomas.reyes@ashfordlane.example` | `Fennel%4147` |
| Nadia Haddad | Associate | `nadia.haddad@ashfordlane.example` | `Cedar@1032` |
| Grace Whitman | Of counsel | `grace.whitman@ashfordlane.example` | `Garnet!4235` |
| Firm Administrator | Office administrator | `admin@ashfordlane.example` | `Chestnut%5317` |

## Clients

Clients open the Client Portal for their own matter only. The public website, consultation booking and client intake need no account.

| Name | Account | Email | Password |
|---|---|---|---|
| Maya Torres | M-2481 · Active | `maya.torres@example.com` | `Larch!9211` |
| Daniel Kim | M-2490 · Active | `daniel.kim@example.com` | `Copper&8319` |
| Sofia Alvarez | M-2496 · Active | `sofia.alvarez@example.com` | `Hickory#3525` |
| Robert Hale | M-2463 · Active | `robert.hale@example.com` | `Sorrel$9938` |
| Sofia Carter | M-2100 · Closed | `sofia.carter@example.com` | `Harbor!8622` |
| Leah Hale | M-2101 · Active | `leah.hale@example.com` | `Aspen@8796` |
| Imani Dunn | M-2102 · Closed | `imani.dunn@example.com` | `Russet@5678` |
| Leah Foster | M-2103 · Closed | `leah.foster@example.com` | `Maple%6106` |
| Nina Foster | M-2104 · Closed | `nina.foster@example.com` | `Sienna#4044` |
| Paul Carter | M-2105 · Active | `paul.carter@example.com` | `Meadow@3590` |
| Imani Morales | M-2106 · Active | `imani.morales@example.com` | `Saffron#5858` |
| Rosa Brooks | M-2107 · Active | `rosa.brooks@example.com` | `Maple!3060` |
| Sofia Nguyen | M-2108 · Closed | `sofia.nguyen@example.com` | `Saffron#5048` |
| Ethan Grant | M-2109 · Active | `ethan.grant@example.com` | `Rowan%1254` |
| Hannah Shah | M-2110 · Active | `hannah.shah@example.com` | `Rowan%6884` |
| Ryan Ortiz | M-2111 · Closed | `ryan.ortiz@example.com` | `Sorrel!4518` |
| Nina Quinn | M-2112 · Active | `nina.quinn@example.com` | `Willow#4467` |
| Hannah Price | M-2113 · Active | `hannah.price@example.com` | `Hickory%1654` |
| Hassan Patel | M-2114 · Active | `hassan.patel@example.com` | `Birch@3007` |
| Grace Mendez | M-2115 · Closed | `grace.mendez@example.com` | `Birch#5364` |
| Andre Grant | M-2116 · Active | `andre.grant@example.com` | `Fennel#8178` |
| Luis Okafor | M-2117 · Active | `luis.okafor@example.com` | `Amber!5615` |
| Caleb Sullivan | M-2118 · Closed | `caleb.sullivan@example.com` | `Aspen!5538` |
| Fatima Pierce | M-2119 · Closed | `fatima.pierce@example.com` | `Quartz@2964` |
| Rosa Dunn | M-2120 · Active | `rosa.dunn@example.com` | `Hazel&7803` |
| Maya Kim | M-2121 · Closed | `maya.kim@example.com` | `Willow#8716` |
| Caleb Bennett | M-2122 · Active | `caleb.bennett@example.com` | `Sorrel!4010` |
| Lucia Dunn | M-2123 · Closed | `lucia.dunn@example.com` | `Ember$4048` |
| Lucia Sullivan | M-2124 · Closed | `lucia.sullivan@example.com` | `Maple@3513` |
| Ryan Kim | M-2125 · Active | `ryan.kim@example.com` | `Rowan@8115` |
| Lucia Price | M-2126 · Active | `lucia.price@example.com` | `Larch%4989` |
| Ethan Fischer | M-2127 · Active | `ethan.fischer@example.com` | `Linden$3139` |
| Alana Nguyen | M-2128 · Closed | `alana.nguyen@example.com` | `Chestnut&5877` |
| Sofia Pierce | M-2129 · Active | `sofia.pierce@example.com` | `Sienna&6899` |
| Derek Mendez | M-2130 · Active | `derek.mendez@example.com` | `Garnet%9614` |
| Fatima Haddad | M-2131 · Active | `fatima.haddad@example.com` | `Harbor%3063` |
| Rosa Abbott | M-2132 · Closed | `rosa.abbott@example.com` | `Ember@1154` |
| Andre Yilmaz | M-2133 · Active | `andre.yilmaz@example.com` | `Garnet#7670` |
| Samuel Mendez | M-2134 · Active | `samuel.mendez@example.com` | `Pebble#7851` |
| Mei Ibrahim | M-2135 · Closed | `mei.ibrahim@example.com` | `Rowan!3223` |
| Caleb Mendez | M-2136 · Closed | `caleb.mendez@example.com` | `Walnut@2219` |
| Gavin Grant | M-2137 · Active | `gavin.grant@example.com` | `Harbor&3934` |
| Isaac Rahman | M-2138 · Closed | `isaac.rahman@example.com` | `Quartz#1678` |
| Tessa Torres | M-2139 · Active | `tessa.torres@example.com` | `Juniper!7114` |
| Samuel Reyes | M-2140 · Closed | `samuel.reyes@example.com` | `Sorrel#6709` |
| Derek Patel | M-2141 · Active | `derek.patel@example.com` | `Birch$5970` |
| Alana Lin | M-2142 · Closed | `alana.lin@example.com` | `Juniper&3240` |
| Mei Morales | M-2143 · Active | `mei.morales@example.com` | `Harbor%6385` |
| Derek Rahman | M-2144 · Closed | `derek.rahman@example.com` | `Harbor@3514` |
| Hannah Haddad | M-2145 · Closed | `hannah.haddad@example.com` | `Hazel@9334` |
