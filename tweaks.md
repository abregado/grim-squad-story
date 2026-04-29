Overall
use a non-serif font.
The tab navigation should be along the top on desktop.
The undo and menu buttons can be icons without text.
The tabs can look more like tabs, rounded top corners, flat bottom, flush with the top of the section below.

Main menu/save game screen
put save slots side by side horizontally
We need a button here that goes to a rules page where i can explain how this dashboard work.

Narrative view
choice button style should be more different from the story node text areas.
choices buttons that have been made should not be hoverable, and change style
When swapping to the narrative tab, scroll to the bottom
scroll down whenever you make a choice so the outcome text is in view

Choose your squad screen
Character cards should be portrait aspect.
The cards should be a in a horizontally scrollable list that can be click-dragged, or touch-dragged left and right.
The Current card in the middle is the selected card and is bigger
the other cards left and right are smaller and lead off the screen (overflow:hidden)
The continue and choose a sidekick buttons should be stacked vertically and positioned at the bottom of the screen.
Each character should have an image link, and this image should be used for the background of their card.

Choose a story screen
 similar design to the choose your squad screen above. 
stories need an author string

when writing a story remember that each story node should have 160 charcaters max
if a story node has choices, the choice setup should have 80 characters max and 80 characters per outcome string
The choice text should be one sentance max.

story #1
blurb: A blight is spreading across an agri world. A signal has been discovered somewhere near the center which prompts investigation.
Characters:
A space marine captain.
An admech technoarcheologist.
An eldar farseer
A chaos champion
A battle sister superior.
intro node 1: the protag arrives at the signal source, an underground hidden bunker.
intro node 2: The squad enters the catacomb and signal with HQ is cut. The heroes are on their own.
intro node 3.1: (only shown if team is eldar) The catacomb has signs of eldar technology
Briefing 1 sections:
board setup (image) - create a square blank, i will exchange it later
deployement (text) - add a paragraph
mission rules (text) - create one paragraph, i will replace it
mission action (text) - create one paragraph, i will replace it
enemy spawn roll table 2d6 (table) - create dummy content
victory conditions (text) - create one paragraph, i will replace it
Moments:
R1: trigger - a unit moves into room 1. Story node about a human captive here. Choice: kill, bring with, leave alone
R2: trigger - a unit moves into room 2. Story node where extra enemies spawn at remaining rooms.
R3: trigger - a unit moves into room 3. 
Explored: trigger - two rooms have been explored. Story point where the exit appears. Gives way-down tag.
EXIT: trigger - all units have moved to the exit. Only appears when way-down tag is gained. continues the story. Story beat where choices are [the protag is still standing/the protag was taken out]. If the protag was taken out then they catch up to the group. 
Story Node: The way down leads into a clearly eldar megastructure. One large chamber contains what is obviously a webway portal in the center. Psychic energy is leaking from the portal.
Story Node: As you begin your approach to the portal, a shriek sounds. Clearly something knows you are here and wants you gone.
Briefing 2 sections:
board setup (image) - create a square blank, i will exchange it later
deployement (text) - add a paragraph
mission rules (text) - create one paragraph, i will replace it
mission action (text) - create one paragraph, i will replace it
enemy spawn roll table 2d6 (table) - create dummy content
victory conditions (text) - create one paragraph, i will replace it
Moments:
PORTAL: trigger - One unit moves close to the portal. Story node with choices on how to open the portal. The portal opens if you make a sacrifice of suffering.
Choice 1 - only if captive-brought tag. Sacrifice the prisoner to open the portal
Choice 2 - only if eldar team. Sing a sorrowful song to open the portal
Choice 3 - the protaganist makes a personal sacrifice to open the portal
Choice 4 - the protaganist orders an underling to make the sacrifice to open the portal



Story #2
blurb: Magos Krast sends a force to investigate strange tyranid activity on a previously destroyed world.
Characters:
A space marine captain.
An admech technoarcheologist.
A Skitarri vanguard captain.
An imperial inquisitor.
A battle sister superior.
intro node 1: The force arrives at the site of the growth. 4 entrances can be seen, and the heroes know they need to deploy scout drones into the hive.
Briefing 1 sections:
board setup (image) - create a square blank, i will exchange it later
deployement (text) - add a paragraph
mission rules (text) - create one paragraph, i will replace it
mission action (text) - create one paragraph, i will replace it
enemy spawn roll table 2d6 (table) - create dummy content
victory conditions (text) - create one paragraph, i will replace it
Moments:
KILL: trigger - 6 enemies are defeated. Adds a story node without choice that spawns 3 rolls on the enemy table.
D1: trigger - the fourth point is scouted by the protag. Adds a story node where the protag notices something.
D2: trigger - the fourth point is scouted by a different unit. Adds a story node where the unit reports something to the protag.
WAIT: trigger - turn 3 ends. A story node where a large enemy appears on the board.
Both the D1 and D2 story nodes will continue the story.
Story Node - The scans reveal the center of the hive a few kilometers away
Story Node - a communique from Krast reqesting that you personally inspect the hive.
Story node - the ship in orbit bombards the hive coordinates and your team mount up to go investigate.
Choice - use ground transport - adds no-delay tag
Choice - use air transport - adds aerial-intel tag
Choice - cover the distance on foot - adds stealth tag
Briefing 2:
board setup (image)
deployment (text) - appears if no-delay tag
deployment (text) - appears if aerial-intel tag
deployment (text) - appears if stealth tag
mission rules (text)
additional rules (text) - appears if aerial-intel tag
additional rules (text) - appears if stealth tag
mission action (text)
enemy spawn roll table 2d6 (table)
victory conditions (text)
Moments:
RAGE1: trigger - turn 2 begins. Story beat where many enemies arrive from off board. Appears if aerial-intel tag
RAGE2: trigger - turn 3 begins. Appears if no-delay tag. Story beat where many enemies arrive from off board. Appears if aerial-intel tag.
SEE: trigger - the protaganist completes the mission action. Story beat where the protag sees the exposed entrance of a bunker under the crater
REPORT: trigger - a unit other than the protaganist completes the mission action. A story beat where the protag gets a report that there is an exposed entrance of a bunker under the crater. 
Both SEE and REPORT continue the story.
Story node: The protag recognizes the bunker as their old lab where they were working on a relic before they were forced to leave during the exterminatus that destroyed this planet.
Story node: The tyranid biomass is fused with the relic. The plan is to rig explosives to the biomass to ensure its destruction. As backup, another orbital strike is planned.
choice - order a pickup asap - adds tag pickup-incoming
choice - hold here to try and extract the relic - adds tag relic-attempt
Briefing 3:
board setup (image)
deployment (text)
mission rules (text)
additional rules (text) - appears if relic-attempt tag
mission action (text)
enemy spawn roll table 2d6 (table)
victory conditions (text) - appears if pickup-incoming tag
victory conditions (text) - appears if relic-attempt tag
Moments:
ARRIVE: trigger - turn 4 starts. story beat. Spawns the extraction zone.
STRIKE: trigger - turn 4 ends. story beat - The strike lands and destroys everything. Continues the story.
LEAVE: trigger - the last model leaves the board. requires the bomb-set tag. Story beat, 
LAST: trigger - the protaganist is taken out of action. Story beat where the protag can sacrifice themselves to detonate the explosives ending the mission, or they can take out some enemies and die heroically, hoping the others can finish the mission.
FREE: trigger - the relic is freed from the biomass. Requires the relic-attempt tag. Story node where the relic becomes a marker and must be removed from the board.






