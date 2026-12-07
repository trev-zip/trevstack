import { ListRequestSchema } from "$gen/cursor/v1/list_pb";
import { sourceItems, sourceLabel } from "$lib/cursor-pad";
import { createStreamingStore } from "$lib/effect";
import { DateField } from "$lib/form/date-field";
import { Form } from "$lib/form/form";
import { useForm } from "$lib/form/hook";
import { NumberField } from "$lib/form/number-field";
import { protoSchema } from "$lib/form/proto-schema";
import { SelectField } from "$lib/form/select-field";
import { SubmitButton } from "$lib/form/submit-button";
import { TextField } from "$lib/form/text-field";
import { formatCoordinate, formatTimestamp } from "$lib/format";
import { CursorClient } from "$lib/rpc";
import { Table, type TableScrollMode } from "$lib/table";
import type { MessageInitShape } from "@bufbuild/protobuf";
import { type Component, createSignal } from "solid-js";

import { FilteredTable } from "./filtered-table";

/** The filters and results of the positions table, which outlive its tab. */
export function createPositions() {
  const [request, setRequest] = createSignal<MessageInitShape<typeof ListRequestSchema>>({});
  const stream = createStreamingStore(
    request,
    (req) => CursorClient.list(req),
    (resp) => resp.cursor!,
  );

  const form = useForm(protoSchema(ListRequestSchema), () => ({
    validation: {
      onChange: true,
    },
    onSubmit: async ({ value }) => {
      setRequest(value);
    },
  }));

  return { stream, form };
}

export type PositionsState = ReturnType<typeof createPositions>;

export const Positions: Component<{ state: PositionsState }> = (props) => {
  const Filters: Component = () => (
    <Form form={props.state.form} class="justify-center">
      <TextField field={props.state.form.field("username")} label="User" />
      <SelectField field={props.state.form.field("source")} label="Source" items={sourceItems} />
      <NumberField field={props.state.form.field("streamId")} label="Stream" min={1} step={1} />
      <div class="grid grid-cols-2 gap-2">
        <NumberField
          field={props.state.form.field("minX")}
          label="Min X"
          min={0}
          max={1}
          step={0.01}
        />
        <NumberField
          field={props.state.form.field("maxX")}
          label="Max X"
          min={0}
          max={1}
          step={0.01}
        />
        <NumberField
          field={props.state.form.field("minY")}
          label="Min Y"
          min={0}
          max={1}
          step={0.01}
        />
        <NumberField
          field={props.state.form.field("maxY")}
          label="Max Y"
          min={0}
          max={1}
          step={0.01}
        />
      </div>
      <DateField field={props.state.form.field("start")} label="Start" />
      <DateField field={props.state.form.field("end")} label="End" />
      <SubmitButton form={props.state.form} label="Filter" />
    </Form>
  );

  const PositionsTable: Component<{ scrollMode?: TableScrollMode }> = (tableProps) => (
    <Table.Table
      columns={["14rem", "minmax(6rem, 2fr)", "5rem", "5rem", "5rem", "5rem"]}
      scrollMode={tableProps.scrollMode}
    >
      <Table.Header>
        <th>Timestamp</th>
        <th>User</th>
        <th>Source</th>
        <th>Stream</th>
        <th>X</th>
        <th>Y</th>
      </Table.Header>
      <Table.Body items={props.state.stream.items} loading={props.state.stream.loading()}>
        {(cursor) => (
          <>
            <td class="text-sm text-foreground-subtle tabular-nums">
              {formatTimestamp(cursor.timestamp)}
            </td>
            <td class="truncate font-medium">{cursor.username}</td>
            <td>{sourceLabel(cursor.source)}</td>
            <td class="font-mono tabular-nums">{cursor.streamId.toString()}</td>
            <td class="font-mono tabular-nums">{formatCoordinate(cursor.x)}</td>
            <td class="font-mono tabular-nums">{formatCoordinate(cursor.y)}</td>
          </>
        )}
      </Table.Body>
    </Table.Table>
  );

  return <FilteredTable filters={Filters} table={PositionsTable} />;
};
