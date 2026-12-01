import { useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Alert,
  AppBar,
  Box,
  Checkbox,
  Chip,
  CssBaseline,
  FormControlLabel,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  ThemeProvider,
  Toolbar,
  Typography,
  createTheme,
} from "@mui/material";

type TeamNode = {
  id: string;
  name: string;
  children?: TeamNode[];
};

type Person = {
  id: string;
  name: string;
  teamId: string;
  role: string;
  hours: number;
};

type CheckState = "checked" | "unchecked" | "indeterminate";

const teams: TeamNode[] = [
  {
    id: "eng",
    name: "Engineering",
    children: [
      { id: "eng-fe", name: "Frontend" },
      { id: "eng-be", name: "Backend" },
      {
        id: "eng-plat",
        name: "Platform",
        children: [
          { id: "eng-plat-infra", name: "Infra" },
          { id: "eng-plat-dx", name: "Developer experience" },
        ],
      },
    ],
  },
  {
    id: "design",
    name: "Design",
    children: [
      { id: "design-brand", name: "Brand" },
      { id: "design-product", name: "Product" },
    ],
  },
];

const initialPeople: Person[] = [
  {
    id: "p1",
    name: "Amina Shah",
    teamId: "eng-fe",
    role: "UI engineer",
    hours: 32,
  },
  {
    id: "p2",
    name: "Leo Park",
    teamId: "eng-fe",
    role: "Design systems",
    hours: 24,
  },
  {
    id: "p3",
    name: "Noah Adeyemi",
    teamId: "eng-be",
    role: "API engineer",
    hours: 40,
  },
  {
    id: "p4",
    name: "Priya Nair",
    teamId: "eng-plat-infra",
    role: "SRE",
    hours: 36,
  },
  {
    id: "p5",
    name: "Jonah Berg",
    teamId: "eng-plat-dx",
    role: "Tooling",
    hours: 20,
  },
  {
    id: "p6",
    name: "Maya Chen",
    teamId: "design-brand",
    role: "Brand designer",
    hours: 30,
  },
  {
    id: "p7",
    name: "Elena Voss",
    teamId: "design-product",
    role: "Product designer",
    hours: 28,
  },
  {
    id: "p8",
    name: "Samir Haddad",
    teamId: "design-product",
    role: "Content design",
    hours: 16,
  },
];

function flattenTeams(nodes: TeamNode[]): TeamNode[] {
  return nodes.flatMap((node) => [
    node,
    ...(node.children ? flattenTeams(node.children) : []),
  ]);
}

function leafIds(node: TeamNode): string[] {
  if (!node.children?.length) return [node.id];
  return node.children.flatMap(leafIds);
}

const teamNameById = new Map(
  flattenTeams(teams).map((team) => [team.id, team.name]),
);
const leafCount = teams.flatMap(leafIds).length;

function checkState(node: TeamNode, selected: ReadonlySet<string>): CheckState {
  return selected.has(node.id) ? "checked" : "unchecked";
}

function toggleTeam(
  node: TeamNode,
  selected: ReadonlySet<string>,
): Set<string> {
  const next = new Set(selected);
  if (next.has(node.id)) next.delete(node.id);
  else next.add(node.id);
  return next;
}

function visiblePeople(
  people: Person[],
  _selected: ReadonlySet<string>,
): Person[] {
  return people;
}

const theme = createTheme({
  palette: {
    primary: { main: "#0b57d0" },
    background: { default: "#f6f8fb" },
  },
  shape: { borderRadius: 10 },
  typography: {
    fontFamily: '"Segoe UI", "Roboto", "Helvetica", "Arial", sans-serif',
  },
});

function TeamBranch({
  node,
  depth,
  selected,
  onToggle,
}: {
  node: TeamNode;
  depth: number;
  selected: ReadonlySet<string>;
  onToggle: (node: TeamNode) => void;
}) {
  const state = checkState(node, selected);

  return (
    <Box>
      <FormControlLabel
        sx={{ ml: depth * 1.5, my: 0.15 }}
        control={
          <Checkbox
            size="small"
            checked={state === "checked"}
            indeterminate={state === "indeterminate"}
            onChange={() => onToggle(node)}
            slotProps={{ input: { "aria-label": node.name } }}
          />
        }
        label={node.name}
      />
      {node.children?.map((child) => (
        <TeamBranch
          key={child.id}
          node={child}
          depth={depth + 1}
          selected={selected}
          onToggle={onToggle}
        />
      ))}
    </Box>
  );
}

function App() {
  const [selected, setSelected] = useState<Set<string>>(() => new Set());
  const [people] = useState(initialPeople);
  const rows = useMemo(
    () => visiblePeople(people, selected),
    [people, selected],
  );
  const selectedIds = [...selected];

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AppBar position="static" elevation={0}>
        <Toolbar>
          <Typography variant="h6" component="h1" sx={{ flexGrow: 1 }}>
            UI Talent
          </Typography>
          <Chip label="Material UI" color="secondary" size="small" />
        </Toolbar>
      </AppBar>
      <Box sx={{ maxWidth: 1100, mx: "auto", px: 2, py: 3 }}>
        <Stack spacing={2}>
          <Box
            sx={{
              display: "flex",
              flexDirection: { xs: "column", md: "row" },
              gap: 2,
              alignItems: "stretch",
            }}
          >
            <Paper sx={{ p: 2, width: { md: 340 }, flexShrink: 0 }}>
              <Stack
                direction="row"
                spacing={1}
                sx={{ mb: 1, alignItems: "center" }}
              >
                <Typography variant="h6" component="h2">
                  Teams
                </Typography>
                <Chip size="small" color="warning" label="Task 1" />
              </Stack>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                {leafCount} leaf teams. A parent check selects every descendant
                and is indeterminate when only some leaves are selected. The
                table lists people from selected leaf teams, or the empty state
                when nothing is selected.
              </Typography>
              {teams.map((team) => (
                <TeamBranch
                  key={team.id}
                  node={team}
                  depth={0}
                  selected={selected}
                  onToggle={(node) => setSelected(toggleTeam(node, selected))}
                />
              ))}
              <Stack
                direction="row"
                spacing={0.5}
                useFlexGap
                sx={{ mt: 2, flexWrap: "wrap" }}
              >
                {selectedIds.length === 0 ? (
                  <Chip
                    size="small"
                    variant="outlined"
                    label="Nothing selected"
                  />
                ) : (
                  selectedIds.map((id) => (
                    <Chip
                      key={id}
                      size="small"
                      label={teamNameById.get(id) ?? id}
                    />
                  ))
                )}
              </Stack>
            </Paper>
            <Paper sx={{ p: 2, flex: 1, minWidth: 0 }}>
              <Stack
                direction="row"
                spacing={1}
                sx={{ mb: 1, alignItems: "center" }}
              >
                <Typography variant="h6" component="h2">
                  Hours
                </Typography>
                <Chip size="small" color="warning" label="Task 2" />
              </Stack>
              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ mb: 1.5 }}
              >
                Click Hours to edit. Enter or blur commits, Escape cancels.
                Hours must be a whole number from 0 through 40, and an invalid
                value keeps the Material UI error state. Name, Team, and Role
                stay read-only.
              </Typography>
              {rows.length === 0 ? (
                <Alert severity="warning">
                  No people match the selected teams.
                </Alert>
              ) : (
                <TableContainer>
                  <Table size="small" aria-label="People hours">
                    <TableHead>
                      <TableRow>
                        <TableCell>Name</TableCell>
                        <TableCell>Team</TableCell>
                        <TableCell>Role</TableCell>
                        <TableCell align="right">Hours</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {rows.map((person) => (
                        <TableRow key={person.id} hover>
                          <TableCell>{person.name}</TableCell>
                          <TableCell>
                            {teamNameById.get(person.teamId) ?? person.teamId}
                          </TableCell>
                          <TableCell>{person.role}</TableCell>
                          <TableCell align="right">{person.hours}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}
            </Paper>
          </Box>
        </Stack>
      </Box>
    </ThemeProvider>
  );
}

const rootElement = document.getElementById("root");
if (!rootElement) {
  throw new Error("Root element #root is missing");
}

createRoot(rootElement).render(<App />);
