import { Component, HostListener, OnDestroy, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule, Location } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { FormBuilder, FormControl, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Subscription, switchMap } from 'rxjs';
import { Store } from '@ngrx/store';
import { selectUserId } from '@/app/state/user/user.selector';
import { MessageService, TreeNode } from 'primeng/api';
import { TreeModule } from 'primeng/tree';
import { TextareaModule } from 'primeng/textarea';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { MessageModule } from 'primeng/message';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import { ProgressBarModule } from 'primeng/progressbar';
import { ToastModule } from 'primeng/toast';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { QuillModule } from 'ngx-quill';
import Quill from 'quill';
import { Attributor, AttributorStore, Scope, StyleAttributor } from 'parchment';
import { TableBody, TableContainer, TableRow, tableId } from 'quill/formats/table';
import { ListContainer } from 'quill/formats/list';
import QuillContainer from 'quill/blots/container';
import QuillBlock from 'quill/blots/block';
import TableModule from 'quill/modules/table';
import Delta from 'quill-delta';
import type Toolbar from 'quill/modules/toolbar';
import { environment } from '@/app/environments/environment';
import { ConfirmDialogService } from '@/app/shared/components/confirm-action-dialog/services/confirm-dialog.service';
import { ReviewCommentThreadComponent } from '../review-comments/review-comment-thread.component';
import { ReviewCommentsService, ReviewDecision, ReviewSubmitResult } from '../services/review-comments.service';
import {
  REPORT_EDITOR_ENTRY_QUERY_PARAM,
  REPORT_EDITOR_MODES,
  REPORT_EDITOR_MODE_QUERY_PARAM,
} from '../constants/report-review.constants';
import { AuditDescriptionPickerComponent } from '@/app/features/audits/audit-report/audit-description-picker/manage/audit-description-picker.component';
import { AuditDescriptionSelection } from '@/app/features/audits/audit-report/audit-description-picker/models/audit-description.model';
import { DrawIconComponent } from '@/app/shared/components/draw-icon/draw-icon.component';
import { REPORT_TEMPLATES } from '@/app/features/audits/audit-report/report-template/list/report-template-list.component';
import { upsertStaticAuditReport } from '@/app/features/audits/audit-report/final-report/reports-lists-static-data';
import { AUDIT_REPORTS, generateReportId, derivePeriodZone } from '@/app/features/audits/audit-report/final-report/list/final-report-list.component';

// Quill 2's built-in table module ships a toolbar icon for 'table' out of the
// box but no click behaviour - this wires it up as a toggle. 'table' is
// itself a genuine block attribute the table module applies to every cell
// (see insertTable() below), so Quill's own getFormat()/toolbar `update()`
// already marks the button ql-active whenever the cursor sits inside a
// table - clicking it there reads as "unselecting" the table, so that click
// removes the whole table instead of prompting to insert another one.
// Whatever's left is still a real <table> the same way any other content is
// typed, so it round-trips as plain HTML to the backend like everything else.
function handleTableButton(quill: Toolbar['quill']): void {
  const tableModule = quill.getModule('table') as TableModule;
  const [existingTable] = tableModule.getTable();

  // If we are inside a table, delete it.
  if (existingTable) {
    tableModule.deleteTable();
    return;
  }

  // Otherwise, open the table box.
  openTableDialog(quill);
}

// This gets filled in by the component below.
let openTableDialogCallback: ((quill: Toolbar['quill']) => void) | null = null;

function openTableDialog(quill: Toolbar['quill']): void {
  openTableDialogCallback?.(quill);
}

// Same "free function reaches into the component" pattern as openTableDialog
// above - the toolbar handler below has no `this` bound to the Angular
// component, only to the Quill toolbar module.
let openTableBordersDialogCallback: ((quill: Toolbar['quill']) => void) | null = null;

function openTableBordersDialog(quill: Toolbar['quill']): void {
  openTableBordersDialogCallback?.(quill);
}

// Same "free function reaches into the component" pattern as openTableDialog
// above.
let openAuditDescriptionsDialogCallback: ((quill: Toolbar['quill']) => void) | null = null;

function handleAuditDescriptionsButton(quill: Toolbar['quill']): void {
  openAuditDescriptionsDialogCallback?.(quill);
}

// Same "free function reaches into the component" pattern - the table tools
// below warn through the component's toast while it is on screen (falls back
// to a browser alert if no editor is alive).
let showEditorWarningCallback: ((message: string) => void) | null = null;

function showEditorWarning(message: string): void {
  if (showEditorWarningCallback) {
    showEditorWarningCallback(message);
  } else {
    window.alert(message);
  }
}

// Quill's own built-in font-size format - not registered by default, so the
// toolbar's size dropdown (below) needs an explicit whitelist to draw from.
// Matches Word's own font-size box preset list (its steps skip straight from
// 28 to 36 to 48 to 72, same as here) rather than every whole pixel from 8 to
// 72, so the dropdown means the same thing a reader would see picking a size
// in the generated Word document.
// '16px' is listed first (rather than in ascending order) because Quill's
// size picker has no real "unset" state - whichever whitelist entry comes
// first is what every picker (and any text with no explicit size format)
// implicitly falls back to, the same convention Quill's own header dropdown
// uses by putting its default ("Normal") first. Putting '16px' first here
// makes it the actual default shown/applied, not just a selectable option.
const SizeStyle = Quill.import('attributors/style/size') as any;
SizeStyle.whitelist = ['16px', '8px', '9px', '10px', '11px', '12px', '14px', '18px', '20px', '22px', '24px', '26px', '28px', '36px', '48px', '72px'];
Quill.register(SizeStyle, true);

// The snow theme labels its size dropdown via a CSS `content` property keyed
// by [data-value] (quill.snow.css) - that's how it displays "Small"/"Large"/
// "Huge" for its own three built-in values, but the toolbar's array-based
// <select> builder (quill/modules/toolbar.js) never sets an <option>'s text
// content for ANY format, custom or not, so there's no label at all for
// anything outside those three - every one of our own values would otherwise
// silently display the theme's generic unlabelled fallback ("Normal") no
// matter which one is actually selected. Generated straight from the same
// whitelist above so the label always matches the real value.
const sizeLabelStyle = document.createElement('style');
sizeLabelStyle.textContent = SizeStyle.whitelist
  .map(
    (value: string) =>
      `.ql-snow .ql-picker.ql-size .ql-picker-label[data-value="${value}"]::before,` +
      `.ql-snow .ql-picker.ql-size .ql-picker-item[data-value="${value}"]::before{content:"${value}"}`,
  )
  .join('\n');
document.head.appendChild(sizeLabelStyle);

// ─────────────────────────────────────────────────────────────────────────
// Cell/row/column background colouring.
//
// Earlier this painted background-color directly on <td> DOM nodes, which
// looked right until refreshTreeAndFormPreservingValues() (see
// confirmAddSection()/deleteCustomSection()) round-tripped every OTHER
// editor's value through ngx-quill's writeValue(), which reparses the HTML
// string via Quill's clipboard. Quill's clipboard has no matcher for a raw
// background-color style on a <td>, so it fell back to treating it as the
// built-in *inline* `background` format instead - the cell fill degraded to
// a coloured span wrapped around just the text.
//
// The real fix: register our OWN Quill attribute for it (the same mechanism
// Quill's own `align`/`color` formats use), scoped to the whole cell instead
// of just its text. Once registered, Quill's clipboard finds and preserves it
// automatically on every reparse, the same way it already preserves `align`.
// One trade-off: this claims the 'background-color' CSS property for a
// BLOCK-level format, so if this editor ever also needs Quill's built-in
// *inline* text-highlight `background` format (it doesn't today - no such
// toolbar button exists), that would need a different CSS property name.
const CellBackgroundAttributor = new StyleAttributor('cell-background', 'background-color', { scope: Scope.BLOCK });
Quill.register(CellBackgroundAttributor, true);

// Word-style per-edge cell borders - one StyleAttributor per edge, since
// (unlike background-color) a cell legitimately wants a different value on
// each of its 4 sides, e.g. only the table's outer edge, or only its top
// edge under a heading row. Each is registered exactly like
// CellBackgroundAttributor above, so TableCell.format() below (already
// generic over any registered block-scoped Attributor) needs no changes at
// all to support these, and Quill's clipboard preserves them across
// save/reload the same way it already preserves cell-background.
//
// quill.snow.css applies `.ql-editor td{border:1px solid #000}` to every
// cell unconditionally - so every border preset (see applyBorderPreset()
// further below) must write an EXPLICIT value on every edge of every
// affected cell, literally 'none' where no border should show, never just
// omit the property - leaving an edge unset does not mean "no border"
// here, it means "let the theme's own default grid line show instead".
const BorderTopAttributor = new StyleAttributor('border-top', 'border-top', { scope: Scope.BLOCK });
const BorderRightAttributor = new StyleAttributor('border-right', 'border-right', { scope: Scope.BLOCK });
const BorderBottomAttributor = new StyleAttributor('border-bottom', 'border-bottom', { scope: Scope.BLOCK });
const BorderLeftAttributor = new StyleAttributor('border-left', 'border-left', { scope: Scope.BLOCK });
Quill.register(BorderTopAttributor, true);
Quill.register(BorderRightAttributor, true);
Quill.register(BorderBottomAttributor, true);
Quill.register(BorderLeftAttributor, true);

const NO_BORDER_VALUE = 'none';

// Remembers "this cell is a table heading" so it survives saving/reloading.
const TableHeadingAttributor = new Attributor('table-heading-cell', 'data-table-heading', { scope: Scope.BLOCK });
// Remembers how many columns the heading cell should stretch across.
const ColSpanAttributor = new Attributor('colspan', 'colspan', { scope: Scope.BLOCK });
Quill.register(TableHeadingAttributor, true);
Quill.register(ColSpanAttributor, true);

// Carries a cell's row id across a save/reload without ever being a
// competing block-TYPE attribute the way 'table' (TableCell's own blotName)
// is. Quill's own reconstruction (Editor.applyDelta, quill/core/editor.js)
// inserts plain text first and only afterwards calls .format() once per
// attribute key present on that line - so if a delta line ever carried BOTH
// 'table-cell-line' (this line's own type) AND 'table' (a DIFFERENT type,
// now a Container instead of a line since TableCell isn't a Block anymore),
// the second .format() call would call replaceWith() and swap the
// just-inserted, already-typed-into line out for an empty table cell,
// discarding its text. A genuine Attributor like this one only ever writes
// a plain DOM attribute (see StyleAttributor/Attributor.add() above), so it
// can safely ride along on the SAME line as 'table-cell-line' - see
// TableCellLine.optimize() below for how the value gets from here onto the
// actual cell, and the matchTableCell()/stripUnsafeRowAttribute() clipboard
// matchers further down for how it gets here in the first place.
const TableRowIdAttributor = new Attributor('table-row-id', 'data-cell-row', { scope: Scope.BLOCK });
Quill.register(TableRowIdAttributor, true);

// Marks every line/list-item that came from the SAME source <td> during one
// reconstruction pass - unlike TableRowIdAttributor (deliberately identical
// across every <td> in one <tr>, so sibling cells fuse into one row), this id
// is unique per <td> instance, generated fresh in matchTableCell() below. It
// exists purely as transient bookkeeping for mergeFragmentedCellsInRow() -
// see stripCellInstanceMarkers() for why it must never survive past that.
const TableCellInstanceAttributor = new Attributor('table-cell-instance', 'data-cell-instance', { scope: Scope.BLOCK });
Quill.register(TableCellInstanceAttributor, true);

let cellInstanceCounter = 0;
function nextCellInstanceId(): string {
  cellInstanceCounter += 1;
  return `cell-instance-${cellInstanceCounter}`;
}

// ─────────────────────────────────────────────────────────────────────────
// A table cell used to be exactly one line - Quill's stock TableCell extends
// its Block blot directly, so the <td> DOM node WAS the line, with no room
// for a second line or a nested list. That's why a bullet list applied
// inside a cell used to hoist the list out and split the table in two, and
// why Enter inside a cell couldn't add a second line at all.
//
// Fix: give a cell one more level of nesting, matching how every other part
// of the document already stacks multiple lines/lists under one parent.
// TableCellLine is the new "one plain line inside a cell" blot (what a cell
// itself used to be); TableCell now just holds a sequence of these and/or a
// real bullet/numbered list, reusing Quill's own ListContainer/ListItem
// completely unchanged - nothing about lists themselves needed to change,
// only what's allowed to contain them.
//
// This intentionally does NOT rely on Quill/Parchment's generic "auto-wrap
// adjacent same-attribute lines into one shared container" mechanism (the
// same mechanism that groups multiple <li>s into one <ul>, and previously
// grouped multiple <td>s sharing one data-row into one <tr>) to group lines
// into a cell. That mechanism merges by comparing an attribute value shared
// by ADJACENT auto-wrapped containers - but insertTable() below still needs
// every column in one row to share the SAME row id (so they merge into one
// <tr>, exactly as before), which would also make every column's default
// line look identical to Parchment and fuse all of them into one big cell.
// So TableCell.checkMerge() below unconditionally refuses to merge two
// cells - a new line only ever joins an EXISTING cell because our own code
// (insertHeadingRow, the table module patches, and the Enter key handler
// below) appends it directly to that cell's children, never by letting
// Parchment infer the grouping from a shared attribute.
class TableCellLine extends QuillBlock {
  static override blotName = 'table-cell-line';
  static override tagName = 'P';
  // A bare tagName of 'P' with no className would clobber Quill's OWN
  // registry slot for tag 'P' (Parchment's Registry.register() only lets ONE
  // definition claim a given tag when neither has a className - see
  // node_modules/parchment/dist/parchment.js, Registry.register()), silently
  // turning EVERY plain paragraph in the WHOLE app - not just table cells -
  // into a TableCellLine. The className keeps this blot's own registry slot
  // (classes['ql-table-cell-line']) separate from the default block's.
  static override className = 'ql-table-cell-line';

  static override formats(): boolean {
    return true;
  }

  // See the big comment above TableCell for why the row id can't safely
  // live on this line's own 'table-cell-line' attribute (two block-type
  // attributes on the same delta op make Quill's own reconstruction
  // destructively replace the just-inserted line - see the comment above
  // TableRowIdAttributor). Instead, whenever this line reconstructs from
  // saved HTML carrying that separate, safe row-id marker, sync it onto
  // whatever cell Parchment just auto-wrapped this line into - a fresh
  // auto-wrapped cell otherwise gets a random id (wrap() has no way to know
  // the right one), which would stop it from ever rejoining the table's
  // other cells (TableRow.checkMerge() below compares this exact value).
  //
  // table-heading-cell/colspan need the exact same forwarding, for a
  // different reason: unlike 'data-row' (read via TableCell.formats(), not
  // an Attributor at all), these two ARE real registered Attributors, so
  // Quill's own clipboard matchAttributor() (quill/modules/clipboard.js)
  // already finds them saved on the <td> during reparse and reattaches them
  // as delta-op attributes automatically - but a Delta only ever carries
  // line-scoped attributes, and the <td> is a Container, not a line, so
  // those ops can only ever land on THIS line. Block.format()'s generic
  // Attributor handling then writes 'data-table-heading'/'colspan' onto the
  // <p> being reconstructed, never onto the fresh auto-wrapped <td> those
  // attributes actually belong on. Confirmed directly against a real saved
  // payload: without this forwarding, a saved heading cell's colspan/heading
  // marker is silently stranded on its inner <p> on every reparse
  // (refreshTreeAndFormPreservingValues() round-tripping every open editor
  // through ngx-quill's writeValue()) - and since colspan is what tells
  // Quill's table module how many <td>s a row needs, the heading row then
  // gets reconciled back down to 3 separate 1-wide cells instead of staying
  // one cell spanning the table, both on screen and in the Word doc
  // generated from that same corrupted saved HTML.
  override optimize(context: any): void {
    super.optimize(context);
    const parent = this.parent as any;
    if (!parent || parent.statics?.blotName !== TableCell.blotName) {
      return;
    }
    const rowId = TableRowIdAttributor.value(this.domNode);
    if (rowId && TableCell.formats(parent.domNode as HTMLElement) !== rowId) {
      parent.format(TableCell.blotName, rowId);
    }

    const headingMarker = TableHeadingAttributor.value(this.domNode);
    if (headingMarker && parent.formats()['table-heading-cell'] !== headingMarker) {
      parent.format('table-heading-cell', headingMarker);
    }

    const colspanValue = ColSpanAttributor.value(this.domNode);
    if (colspanValue && parent.formats()['colspan'] !== colspanValue) {
      parent.format('colspan', colspanValue);
    }
  }
}

class TableCell extends QuillContainer {
  static override blotName = 'table';
  static override tagName = 'TD';

  static override create(value?: string): HTMLElement {
    const node = super.create() as HTMLElement;
    node.setAttribute('data-row', value || tableId());
    return node;
  }

  static formats(domNode: HTMLElement): string | undefined {
    return domNode.hasAttribute('data-row') ? (domNode.getAttribute('data-row') as string) : undefined;
  }

  // QuillContainer (unlike Quill's Block) doesn't set up an attribute store
  // in its constructor, since a plain Container was never meant to carry its
  // own formats before now - reinstate it so format()/formats() below (used
  // for cell-background/table-heading-cell/colspan) still work.
  attributes: AttributorStore;

  constructor(scroll: any, domNode: HTMLElement) {
    super(scroll, domNode);
    this.attributes = new AttributorStore(domNode);
  }

  // See the comment above the class: two adjacent cells must never auto-merge.
  override checkMerge(): boolean {
    return false;
  }

  format(name: string, value: unknown): void {
    if (name === TableCell.blotName && value) {
      this.domNode.setAttribute('data-row', value as string);
      return;
    }
    const format = this.scroll.query(name, Scope.BLOCK);
    if (format instanceof Attributor) {
      this.attributes.attribute(format, value);
    }
  }

  formats(): Record<string, unknown> {
    const formats: Record<string, unknown> = this.attributes.values();
    const value = TableCell.formats(this.domNode as HTMLElement);
    if (value != null) {
      formats[TableCell.blotName] = value;
    }
    return formats;
  }

  cellOffset(): number {
    return this.parent ? (this.parent as any).children.indexOf(this) : -1;
  }

  row(): any {
    return this.parent;
  }

  rowOffset(): number {
    return this.row() ? this.row().rowOffset() : -1;
  }

  table(): any {
    return this.row() && this.row().table();
  }
}

// A stray line/list created outside a cell (undo/redo replay, a paste) gets
// auto-wrapped into a fresh cell instead of corrupting the document.
(TableCellLine as any).requiredContainer = TableCell;
(TableCell as any).requiredContainer = TableRow;
// A cell can hold any number of plain lines and/or one real list; an empty
// cell automatically grows one blank line (Parchment's own Container
// optimize() does this whenever `defaultChild` is set - see
// node_modules/parchment/dist/parchment.js, ParentBlot.optimize()).
(TableCell as any).allowedChildren = [TableCellLine, ListContainer];
(TableCell as any).defaultChild = TableCellLine;
// TableRow.allowedChildren pointed at Quill's OWN stock TableCell class -
// repoint it at ours, or every cell we create would look like an invalid
// child and get unwrapped out of its row on the next optimize() pass.
(TableRow as any).allowedChildren = [TableCell];

Quill.register(TableCellLine, true);
Quill.register(TableCell, true);

// Walks a freshly created blot up to (but not including) the scroll,
// calling optimize() at every level. Needed only for blots THIS FILE
// constructs directly mid optimize pass (see the ListContainer patch just
// below) rather than through the normal insertAt()/formatAt() pipeline -
// those already get walked by Quill's own Scroll.optimize()
// (quill/blots/scroll.js), which marks every ancestor of a genuinely-
// mutated DOM node as needing another look; a node this file conjures up
// itself, after that walk has already started, isn't on that list and
// would otherwise never get its own requiredContainer/checkMerge pass (e.g.
// wrapping it into a row, then that row into the table) applied at all.
// Stops at the scroll rather than including it: Scroll.optimize()'s own
// signature is (mutations, context) - two array/object params, not the
// single context object every other blot's optimize() takes - so calling
// it the same way as everything else crashes (`mutations.push` on a
// plain object). Nothing above table-container level needs fixing up here.
function optimizeUpward(blot: any): void {
  let current = blot;
  while (current && current.parent) {
    current.optimize({});
    current = current.parent;
  }
}

// A real bullet/numbered list saved from inside a table cell reconstructs,
// via Quill's clipboard, as an ordinary top-level ListContainer/ListItem -
// nothing about a <ul> itself marks it as table content (only the safe row
// id on each <li>, applied by matchTableCell() below, does), and
// ListContainer has no standing "must be inside a table cell" requirement
// of its own - giving it one unconditionally would force EVERY plain list
// in the whole document into a table cell, not just ones that came from
// one. So the list container reaches up for itself instead, exactly like
// TableCellLine.optimize() above: once it optimizes and finds itself
// tagged with a row id but not already inside a cell, it moves itself -
// the WHOLE list, every item - into a freshly built cell.
//
// This hooks ListContainer, not ListItem, and deliberately runs its own
// check AFTER calling the stock optimize() (which is what actually merges
// two ADJACENT ListContainers into one - see ContainerBlot.optimize() in
// node_modules/parchment/dist/parchment.js). Reconstructing two saved
// bullet lines from HTML inserts them as two SEPARATE ops, each of which
// independently auto-wraps into its OWN fresh ListContainer before Quill
// merges the pair back into one shared <ul> - hooking ListItem instead (an
// earlier version of this fix did) ran before that merge, on each item's
// still-separate one-item list, and wrapped EACH one into its own cell -
// silently turning a 2-column row into 3+ columns.
const stockListContainerOptimize = ListContainer.prototype.optimize;
(ListContainer.prototype as any).optimize = function (this: any, context: any): void {
  stockListContainerOptimize.call(this, context);

  // Already absorbed into an earlier sibling's list by the merge above and
  // removed from the tree - nothing left here to wrap.
  if (!this.parent) {
    return;
  }
  if (this.parent.statics?.blotName === TableCell.blotName) {
    return;
  }

  const firstItem = this.children.head;
  const rowId = firstItem ? TableRowIdAttributor.value(firstItem.domNode) : null;
  if (!rowId) {
    return;
  }

  const cell = this.scroll.create(TableCell.blotName, rowId);
  this.parent.insertBefore(cell, this.next || undefined);
  cell.appendChild(this);
  optimizeUpward(cell);
};

// Quill's generic clipboard fallback (matchBlot, quill/modules/clipboard.js)
// tags every op built from a <td>'s children with {table: rowId} once it
// sees TableCell registered for that tag - exactly the destructive
// dual-block-type-attribute collision TableRowIdAttributor's comment above
// describes. This runs afterwards (Quill applies tag-specific matchers
// after the generic ones - see traverse() in that same file) and repairs
// it: strip the unsafe 'table' key, and make sure every line - whether it
// already has a real type (a list item) or, for a value saved before this
// rework existed, none at all (bare text with no <p> wrapper, which would
// otherwise reconstruct as an ordinary top-level paragraph, escaping the
// table exactly like the original list bug) - carries the safe row-id
// marker plus a 'table-cell-line' type if it doesn't already have some
// other one.
// A cell's own border/background CSS, captured off the real parsed <td> in
// matchTableCell() below and replayed onto the real TableCell blot once it
// exists, in applyPendingCellStyles() further down - keyed by the same
// transient table-cell-instance id already used to repair fragmented cells
// (see mergeFragmentedCellsInRow() below), and consumed (deleted) the moment
// it's applied so this never grows unbounded across the app's lifetime.
//
// This exists because Quill's own generic clipboard attribute matching
// (matchAttributor(), quill/modules/clipboard.js) can't carry border-top/
// -right/-bottom/-left across a save/reload by itself: it only recognises a
// CSS property if that EXACT name is literally one of the words in the saved
// style STRING (a plain split on ';'/':' , nothing CSSOM-aware) - but a real
// browser always normalises several individually-set border edges into the
// composite border-width/-style/-color shorthand, so the literal word
// 'border-top' never appears there to match against, and the format is
// silently dropped on every reparse. Confirmed by direct reproduction
// against the real Quill/Parchment modules, not just by reading source.
// Reading the values straight off THIS node - where node.style.borderTop
// correctly resolves regardless of which shorthand form was saved - and
// replaying them once the real cell exists is what makes them survive.
//
// cell-background rides along here too: 'background-color' IS a literal,
// un-shorthanded property name, so Quill's generic matching does pick it up
// - but it applies it to the op's own line, landing on the <p> instead of
// the <td> (there is no forwarding-to-parent step for it, unlike
// table-row-id's TableCellLine.optimize() sync above). Capturing and
// reapplying it here fixes both problems the same way.
interface PendingCellStyle {
  borderTop?: string;
  borderRight?: string;
  borderBottom?: string;
  borderLeft?: string;
  background?: string;
}
const pendingCellStyles = new Map<string, PendingCellStyle>();

function matchTableCell(node: HTMLElement, delta: any, _scroll: any): any {
  const rowId = TableCell.formats(node);
  // One id per <td>, shared by every op below - see TableCellInstanceAttributor
  // above for why: table-row-id alone can't tell "two different <td>s in this
  // row" apart from "two pieces (a list, a paragraph) that came from the SAME
  // <td>", since every <td> in a row deliberately shares that row id.
  const cellInstanceId = nextCellInstanceId();

  const pendingStyle: PendingCellStyle = {};
  if (node.style.borderTop) pendingStyle.borderTop = node.style.borderTop;
  if (node.style.borderRight) pendingStyle.borderRight = node.style.borderRight;
  if (node.style.borderBottom) pendingStyle.borderBottom = node.style.borderBottom;
  if (node.style.borderLeft) pendingStyle.borderLeft = node.style.borderLeft;
  if (node.style.backgroundColor) pendingStyle.background = node.style.backgroundColor;
  if (Object.keys(pendingStyle).length > 0) {
    pendingCellStyles.set(cellInstanceId, pendingStyle);
  }

  return delta.reduce((composed: any, op: any) => {
    if (!op.insert) {
      return composed.push(op);
    }
    const attributes: Record<string, unknown> = { ...op.attributes };
    delete attributes['table'];
    if (rowId != null) {
      attributes['table-row-id'] = rowId;
    }
    attributes['table-cell-instance'] = cellInstanceId;
    if (!('table-cell-line' in attributes) && !('list' in attributes)) {
      attributes['table-cell-line'] = true;
    }
    return composed.insert(op.insert, Object.keys(attributes).length ? attributes : undefined);
  }, new Delta());
}

// Quill's own stock 'tr' matcher (matchTable, quill/modules/clipboard.js)
// ALSO tags every op in a row with {table: <1-based row position>} - the
// same unsafe collision as above, just with a position number instead of
// our real saved row id (which matchTableCell already captured more
// accurately). Runs after that stock matcher for the same tag-specific
// ordering reason, and just strips what it added straight back off.
function stripUnsafeRowAttribute(_node: HTMLElement, delta: any, _scroll: any): any {
  return delta.reduce((composed: any, op: any) => {
    if (!op.insert || !op.attributes || !('table' in op.attributes)) {
      return composed.push(op);
    }
    const attributes = { ...op.attributes };
    delete (attributes as any).table;
    return composed.insert(op.insert, Object.keys(attributes).length ? attributes : undefined);
  }, new Delta());
}

// Reloading a saved table (ngx-quill's writeValue() calling
// quill.clipboard.convert() + quill.setContents() - the exact path
// refreshTreeAndFormPreservingValues() drives for every OTHER open editor
// whenever a custom section is added/removed) can come back with ONE saved
// <td>'s content fragmented across SEVERAL adjacent cells in the same row
// instead of staying in one cell - verified directly against the real
// quill/formats/table + quill/formats/list modules (outside the Angular app,
// via a small esbuild-bundled harness), not just by reading source.
//
// The cause is the same "Delta pipeline can't safely build multiple lines
// inside a Container-based cell in one pass" problem the paste patch below
// exists for, just triggered here by Editor.applyDelta's plain sequential
// per-op reconstruction instead of a paste event: TableCellLine.optimize()
// and the ListContainer.optimize patch above each independently auto-wrap
// whatever bare line/list they're attached to into a FRESH TableCell the
// moment their own parent isn't one yet - neither checks whether an adjacent,
// already-created cell from the SAME source <td> exists to join instead. Two
// (or more) pieces that were saved inside ONE <td> - a list split across a
// timing-dependent partial merge, or a list followed/preceded by a plain
// paragraph, which never merges via Parchment's own adjacent-container
// mechanism at all since they're different blot types - each end up in their
// own cell. Because every fragment still carries the SAME table-row-id
// (matchTableCell() tags every op inside one <td> identically),
// TableRow.checkMerge() (quill/formats/table.js) faithfully merges same-row-id
// ROWS together anyway - so the fragments surface as extra COLUMNS in the
// same row, never as visibly separate rows.
//
// Rather than chase the exact timing Parchment's merge would need (order-
// dependent and, per that same test harness, not reliably fixable by
// reordering these hooks), repair the one specific, identifiable artifact it
// produces: any run of adjacent cells in a row that share the SAME
// table-cell-instance id (see TableCellInstanceAttributor/matchTableCell()
// above) - meaning they were saved inside the exact same <td>, regardless of
// what mix of lines/lists they hold - gets merged back into one cell, once,
// right after Quill finishes reconstructing.
function cellInstanceId(cell: any): string | null {
  let child = cell.children.head;
  while (child) {
    const line = child.statics?.blotName === ListContainer.blotName ? child.children.head : child;
    const value = line ? TableCellInstanceAttributor.value(line.domNode) : null;
    if (value) {
      return value;
    }
    child = child.next;
  }
  return null;
}

// Moving one cell's children onto another can newly place two ListContainers
// directly adjacent (the "one list fragmented across cells" case above) -
// Parchment's own stock adjacent-container merge would fuse those back into
// one <ul>/<ol> on its next optimize() pass, but that's not relied on here
// (see the big comment on mergeFragmentedCellsInRow below for why chasing
// Parchment's own merge timing isn't safe); fusing this one known seam
// directly is equivalent and immediate. Every other freshly-adjacent pairing
// (two TableCellLines, or a line next to a list) is already valid as-is.
function fuseSeamIfBothLists(before: any, after: any): void {
  if (before && after && before.statics?.blotName === ListContainer.blotName && after.statics?.blotName === ListContainer.blotName) {
    after.moveChildren(before);
    after.remove();
  }
}

function mergeFragmentedCellsInRow(row: any): void {
  let cell = row.children.head;
  while (cell) {
    const next = cell.next;
    const id = cellInstanceId(cell);
    if (next && id != null && id === cellInstanceId(next)) {
      const seamBefore = cell.children.tail;
      next.moveChildren(cell);
      fuseSeamIfBothLists(seamBefore, seamBefore ? seamBefore.next : cell.children.head);
      next.remove();
      continue;
    }
    cell = next;
  }
}

// Replays each cell's captured border/background (see PendingCellStyle above)
// onto the real, final TableCell blot - cell.format() here is the exact same
// generic call setCellBorders()/paintCells() already use, so it survives the
// next save exactly like a border/colour applied by hand through the
// toolbar. Must run AFTER mergeFragmentedCellsInRow() (so a fragmented cell's
// id resolves to the one surviving cell, not a fragment that's about to be
// removed) and BEFORE stripCellInstanceMarkers() (which deletes the very id
// this looks up by).
function applyPendingCellStyles(scroll: any): void {
  if (pendingCellStyles.size === 0) {
    return;
  }
  scroll.descendants(TableCell).forEach((cell: any) => {
    const id = cellInstanceId(cell);
    const pending = id ? pendingCellStyles.get(id) : undefined;
    if (!pending) {
      return;
    }
    if (pending.borderTop !== undefined) cell.format('border-top', pending.borderTop);
    if (pending.borderRight !== undefined) cell.format('border-right', pending.borderRight);
    if (pending.borderBottom !== undefined) cell.format('border-bottom', pending.borderBottom);
    if (pending.borderLeft !== undefined) cell.format('border-left', pending.borderLeft);
    if (pending.background !== undefined) {
      cell.format('cell-background', pending.background);
      // Quill's own generic clipboard matching already (mis)applied this
      // same background onto the cell's first line (see the big comment
      // above PendingCellStyle) - remove that stray copy now that the real
      // one lives on the cell, so it doesn't leak into the next save.
      const firstLine = cell.children.head;
      const line = firstLine?.statics?.blotName === ListContainer.blotName ? firstLine.children.head : firstLine;
      if (line) {
        CellBackgroundAttributor.remove(line.domNode);
      }
    }
    pendingCellStyles.delete(id as string);
  });
}

// The table-cell-instance id is pure single-pass bookkeeping for the merge
// above - unlike table-row-id, it has no reason to survive past it, and
// unlike matchTableCell()'s in-memory Delta-op cleanup elsewhere, this one
// has to be a real DOM attribute removal: getSemanticHTML() (the value ngx-
// quill actually saves) serializes a cell via its LIVE domNode.outerHTML
// (quill/core/editor.js, convertHTML()), not a delta rebuild, so anything
// still physically present on a line's DOM node at this point would otherwise
// leak straight into the saved value.
function stripCellInstanceMarkers(scroll: any): void {
  scroll.descendants(TableCell).forEach((cell: any) => {
    cell.children.forEach((child: any) => {
      if (child.statics?.blotName === ListContainer.blotName) {
        child.children.forEach((item: any) => TableCellInstanceAttributor.remove(item.domNode));
      } else {
        TableCellInstanceAttributor.remove(child.domNode);
      }
    });
  });
}

const stockSetContents = Quill.prototype.setContents;
(Quill.prototype as any).setContents = function (this: any, ...args: any[]): any {
  const result = (stockSetContents as any).apply(this, args);
  // Every row's fragments are merged first, across the WHOLE document, before
  // any stripping happens - stripping per-row as we go would destroy the very
  // signal later rows (or later fragments in the same row) still need to read.
  this.scroll.descendants(TableRow).forEach((row: any) => mergeFragmentedCellsInRow(row));
  applyPendingCellStyles(this.scroll);
  stripCellInstanceMarkers(this.scroll);
  return result;
};

// matchTableCell()/stripUnsafeRowAttribute() above only ever run when the
// PASTED HTML itself contains a <td>/<tr> - true when reloading this app's
// own saved table HTML, but never true for a list copied from somewhere else
// entirely (Word, Outlook, a webpage, a PDF) and pasted with the cursor
// sitting inside an existing cell.
//
// Two earlier versions of this fix (see git history) tagged the pasted delta
// with a real 'table-row-id' - matching what matchTableCell() does for
// genuine <td> content - and handed it to quill.updateContents(), first as
// one big multi-line delta, then as one updateContents() call per line
// (quill-delta's own eachLine()). BOTH still split a bulk paste across
// several new CELLS in the same row instead of nesting one list inside the
// ONE cell pasted into - confirmed by console-logging the actual deltas:
// every single line, applied entirely on its own, still produced its own new
// column. The row-id tag only ever decided WHERE the resulting fragments
// ended up (fused into the original row via TableRow.checkMerge(),
// quill/formats/table.js, which merges adjacent rows whenever their boundary
// cells share the same row id) - it never stopped Editor.applyDelta
// (quill/core/editor.js) from creating those fragments in the first place.
// Inserting a new '\n'-terminated line via updateContents() while the caret
// sits inside a TableCell (a Container, not a line-level Block) is exactly
// the class of problem the 'table enter' keyboard binding above already had
// to work around for Enter - Quill's Delta pipeline has no single valid line
// type to build for a line living inside a Container, no matter how few
// lines are in that one call.
//
// So this fix never calls quill.updateContents()/setContents() to CREATE
// lines inside the cell at all - it builds each pasted line as a real
// Parchment blot and splices it in directly, exactly the way createCell()/
// insertColumn()/insertRow() above already build table structure, and the
// way the 'table enter' handler above already splits an existing line via
// line.split(offset, true) instead of a Delta insert. Quill's own delta
// pipeline is only used for the SAFE part: parsing the pasted HTML into a
// delta in the first place (this.convert(), which still runs matchList,
// Word's mso-list normalization, inline-style matchers, etc. unchanged).
// Inline formatting within a line (bold/italic/underline/strike/color) is
// then applied directly too, via formatAt() on the freshly-created line -
// the same generic Inline-wrapping every other formatted character in the
// document already goes through; only creating/typing a whole NEW line
// inside the cell is unsafe, never formatting text within one that already
// exists.
const INLINE_PASTE_FORMATS = ['bold', 'italic', 'underline', 'strike', 'color'];

// Fills a freshly-created, empty, already-attached line blot (a
// TableCellLine or a ListItem) with one line's worth of plain text plus
// whatever of INLINE_PASTE_FORMATS applied to each run - never anything
// block-level (list/align/etc - the caller already decided that by choosing
// which blot type to create in the first place).
function fillPastedLine(lineBlot: any, lineContent: any): void {
  let text = '';
  const runs: Array<{ start: number; length: number; attributes: Record<string, unknown> }> = [];
  lineContent.ops.forEach((op: any) => {
    if (typeof op.insert !== 'string') {
      return;
    }
    const attributes: Record<string, unknown> = {};
    INLINE_PASTE_FORMATS.forEach((key) => {
      if (op.attributes && op.attributes[key] != null) {
        attributes[key] = op.attributes[key];
      }
    });
    if (Object.keys(attributes).length > 0) {
      runs.push({ start: text.length, length: op.insert.length, attributes });
    }
    text += op.insert;
  });
  if (text.length > 0) {
    lineBlot.insertAt(0, text);
  }
  runs.forEach((run) => {
    Object.keys(run.attributes).forEach((name) => {
      lineBlot.formatAt(run.start, run.length, name, run.attributes[name]);
    });
  });
}

// Fix: wrap Quill's own Clipboard.onPaste (quill/modules/clipboard.js) to
// detect "the paste target is inside one of our cells" from the CURSOR, and
// if so splice the pasted lines directly into that cell's own children
// instead of routing them through updateContents().
const ClipboardModule = Quill.import('modules/clipboard') as any;
const stockOnPaste = ClipboardModule.prototype.onPaste;
ClipboardModule.prototype.onPaste = function (this: any, range: any, context: any): void {
  const quill = this.quill;
  const [leaf] = quill.getLeaf(range.index);
  let cell = leaf;
  while (cell && cell.statics?.blotName !== TableCell.blotName) {
    cell = cell.parent;
  }
  if (!cell) {
    stockOnPaste.call(this, range, context);
    return;
  }

  if (range.length > 0) {
    quill.deleteText(range.index, range.length, Quill.sources.SILENT);
  }
  const [line, offset] = quill.getLine(range.index);
  // The caret has to be inside a plain line directly in this cell for the
  // direct splice below to be correct - if it's already nested one level
  // deeper (inside an existing bullet/numbered list in the same cell), fall
  // back to the stock behaviour rather than risk mis-homing content into or
  // out of that list.
  if (!line || line.parent !== cell) {
    stockOnPaste.call(this, range, context);
    return;
  }

  // force=true: see the 'table enter' handler above for why - without it,
  // splitting exactly at offset 0 or at the line's own end just returns the
  // existing line/its neighbour instead of creating the insertion point.
  const ref = line.split(offset, true);

  // Quill's own Block.split() (quill/blots/block.js) special-cases both
  // boundary offsets - index 0, and the line's own end - DIFFERENTLY from an
  // ordinary mid-line split: instead of moving real content into a genuine
  // 'after' blot, it always creates an empty CLONE and splices it in next to
  // the untouched original line. At offset 0 it inserts that clone BEFORE
  // `line` and returns `line` itself unchanged (so `ref` above is just
  // `line`, still holding whatever - if anything - it already had); at the
  // line's end it inserts the clone AFTER `line` and returns the clone
  // itself (so `ref` above IS that empty clone). Since every pasted line
  // gets spliced in immediately before `ref`, either artifact ends up
  // sitting right at the paste boundary once the loop below finishes -
  // visible as a stray blank line above the pasted content (offset 0), below
  // it (offset at the line's end), or literally both at once when pasting
  // into an already-empty cell (offset 0 there also means "at the line's own
  // end", so `ref === line` stays empty too). `line.prev` right here, before
  // anything else runs, is reliably that leading clone whenever offset is 0.
  const leadingEmptyClone = offset === 0 ? line.prev : null;

  // Quill's own Clipboard.convert() (quill/modules/clipboard.ts) deliberately
  // drops the pasted delta's trailing newline whenever the caret's active
  // formats include a truthy 'table' key - a special case written for the
  // STOCK single-line table cell, where a trailing block newline would only
  // ever add a spurious extra line. TableCell.formats() above bubbles up a
  // 'table' key (the row id) for exactly that reason - it's a genuine format
  // of our OWN multi-line cell - but that same truthy value now also trips
  // Quill's special case here, even though it no longer applies: our cell can
  // hold many lines, so the dropped newline is real content, not a spurious
  // one. Losing it strips whatever block attributes lived on it - if the
  // pasted fragment's last line was a list item, this is exactly why it
  // reconstructs as a plain paragraph instead of the list's last bullet
  // (fillPastedLine()/eachLine() below can only ever build the type recorded
  // in lineAttributes, and quill-delta's own eachLine() reports the missing
  // final newline's attributes as `{}`). Passing 'table' along unconditionally
  // would silently corrupt every paste ending in a list, blockquote, or
  // heading - stripping it here mirrors the exact same fix
  // matchTableCell()/stripUnsafeRowAttribute() above already apply for this
  // identical "bubbled table key" leak.
  const activeFormats: Record<string, unknown> = { ...quill.getFormat(range.index) };
  delete activeFormats['table'];
  const pastedDelta = this.convert(context, activeFormats);
  let listContainer: any = null;
  let listType: unknown = null;
  let lastBlot: any = null;
  pastedDelta.eachLine((lineContent: any, lineAttributes: Record<string, unknown>) => {
    let target: any;
    if (lineAttributes['list']) {
      if (listContainer && listType === lineAttributes['list']) {
        target = quill.scroll.create('list', lineAttributes['list']);
        listContainer.appendChild(target);
      } else {
        listContainer = quill.scroll.create('list-container');
        cell.insertBefore(listContainer, ref);
        target = quill.scroll.create('list', lineAttributes['list']);
        listContainer.appendChild(target);
        listType = lineAttributes['list'];
      }
    } else {
      listContainer = null;
      listType = null;
      target = quill.scroll.create('table-cell-line');
      cell.insertBefore(target, ref);
    }
    fillPastedLine(target, lineContent);
    if (lineAttributes['align']) {
      target.format('align', lineAttributes['align']);
    }
    lastBlot = target;
  });

  // Clean up whichever of the two split() boundary artifacts (see the
  // leadingEmptyClone comment above) is still empty now that the real pasted
  // content has landed - never real content, since leadingEmptyClone is
  // always a fresh childless clone, and ref is only ever this empty at a
  // paste boundary or into an already-blank cell. A line that genuinely
  // holds trailing text after the caret (an ordinary mid-line paste) is
  // never touched by either check.
  if (leadingEmptyClone && leadingEmptyClone.length() <= 1) {
    leadingEmptyClone.remove();
  }
  if (ref.length() <= 1) {
    ref.remove();
  }

  deepOptimize(cell);
  optimizeUpward(cell);
  // A raw quill.update() alone doesn't reliably make ngx-quill notice this
  // change (see the comment on notifyQuillChanged() below) - without this,
  // the paste renders correctly but the bound FormControl/signal still holds
  // the PRE-paste value, so anything that later reads that value (adding a
  // custom section, refreshTreeAndFormPreservingValues(), submit) sees stale
  // or duplicated content instead of what's actually on screen.
  notifyQuillChanged(quill);
  const caretIndex = lastBlot ? lastBlot.offset(quill.scroll) + lastBlot.length() - 1 : range.index;
  quill.setSelection(caretIndex, Quill.sources.SILENT);
  quill.scrollSelectionIntoView();
};

// Inserts a plain content Delta (no leading retain, e.g. the bold-title/
// description blocks the audit-description picker builds) at the current
// selection. Generalizes the exact fix ClipboardModule.onPaste above needs:
// a plain quill.updateContents() with embedded '\n's, while the caret sits
// inside one of our table cells, escapes the cell (see the big comment above
// that patch for why) instead of staying inside it - so this splices each
// line in directly as its own table-cell-line blot instead, exactly like
// that patch does. Outside a table cell, the plain Delta path Quill already
// handles correctly is used as-is.
function insertContentDeltaAtSelection(quill: Toolbar['quill'], content: InstanceType<typeof Delta>): void {
  const index = quill.getSelection(true)?.index ?? quill.getLength();
  const [leaf] = quill.getLeaf(index);
  const cell: any = leaf ? findTableCell(leaf) : null;
  const [line, offset]: [any, number] = cell ? quill.getLine(index) : [null, 0];

  // Not inside one of our cells, or inside one but not on a plain line
  // directly in it (e.g. already nested inside a bullet/numbered list in the
  // same cell) - fall back to the plain path rather than risk mis-homing
  // content into or out of that list.
  if (!cell || !line || line.parent !== cell) {
    quill.updateContents(new Delta().retain(index).concat(content), 'user');
    quill.setSelection(index + content.length(), 0, Quill.sources.SILENT);
    notifyQuillChanged(quill);
    return;
  }

  // force=true: without it, splitting exactly at offset 0 or at the line's
  // own end just returns the existing line/its neighbour instead of creating
  // the insertion point - see the 'table enter' handler above.
  const ref: any = line.split(offset, true);
  const leadingEmptyClone: any = offset === 0 ? line.prev : null;

  let lastBlot: any = null;
  content.eachLine((lineContent: any, lineAttributes: Record<string, unknown>) => {
    const target: any = quill.scroll.create('table-cell-line');
    cell.insertBefore(target, ref);
    fillPastedLine(target, lineContent);
    if (lineAttributes['align']) {
      target.format('align', lineAttributes['align']);
    }
    lastBlot = target;
  });

  // Clean up whichever split() boundary artifact is still empty now that the
  // real content has landed - see the identical cleanup in
  // ClipboardModule.onPaste above for why this can't just always remove `ref`.
  if (leadingEmptyClone && leadingEmptyClone.length() <= 1) {
    leadingEmptyClone.remove();
  }
  if (ref.length() <= 1) {
    ref.remove();
  }

  deepOptimize(cell);
  optimizeUpward(cell);
  notifyQuillChanged(quill);
  const caretIndex = lastBlot ? lastBlot.offset(quill.scroll) + lastBlot.length() - 1 : index;
  quill.setSelection(caretIndex, Quill.sources.SILENT);
}

// Count how many columns one row really covers (a wide cell counts extra).
function columnsInRow(row: any): number {
  let total = 0;
  row.children.forEach((cell: any) => {
    total += cell.domNode.colSpan || 1;
  });
  return total;
}

// Quill normally pads every row to match the biggest CELL COUNT. That would
// wreck our one-wide-cell heading row, so this pads by COLUMN COUNT instead.
(TableContainer.prototype as any).balanceCells = function (this: any): void {
  const rows: any[] = this.descendants(TableRow);
  const widths = rows.map(columnsInRow);
  const maxColumns = Math.max(0, ...widths);

  rows.forEach((row: any, index: number) => {
    const missing = maxColumns - widths[index];
    for (let i = 0; i < missing; i++) {
      let value;
      if (row.children.head != null) {
        value = TableCell.formats(row.children.head.domNode);
      }
      const blot = this.scroll.create('table', value);
      row.appendChild(blot);
      blot.optimize();
    }
  });
};

// A single blot.optimize() call only fills in THAT blot's own default
// child if it's empty - it doesn't then optimize the child it just created,
// so a fresh empty cell ends up with an empty TableCellLine that itself
// still has no Break/<br> child (Quill's Block.defaultChild, inherited by
// TableCellLine - see quill/blots/block.js), and an empty <p> with nothing
// in it at all collapses to zero height and isn't a valid click/cursor
// target - exactly the "table looks empty and I can't type into it" bug.
// Quill's own live-typing path never hits this because every incremental
// DOM mutation is individually tracked and separately optimized by its
// MutationObserver-driven cascade (quill/blots/scroll.js) - but everything
// this file builds directly (a whole table, a whole heading row, a whole
// re-wrapped list) gets attached to the document in ONE bulk DOM
// operation, which that cascade only ever sees as a single mutation on the
// outermost node, never recursing into the fresh content actually inside
// it. So anything built that way has to be optimized all the way down,
// itself, top-down (self first, in case that creates new children, then
// recurse into whatever children exist afterwards - including brand new
// ones), rather than relying on Quill noticing on its own.
function deepOptimize(blot: any): void {
  blot.optimize({});
  blot.children?.forEach(deepOptimize);
}

// A bare cell created straight off the registry (this file's own code, or
// Quill's stock insertColumn()/insertRow() below) has no children yet -
// deepOptimize() is what makes Parchment grow its default TableCellLine
// (see defaultChild above) AND that line's own default Break/<br> (see the
// comment on deepOptimize itself), so every call site that creates a cell
// calls this right after, instead of relying on some later, indirect
// optimize() pass that - for anything built outside normal typing - may
// never actually reach that deep.
function createCell(scroll: any, rowId?: string): any {
  const cell = scroll.create('table', rowId);
  // we have disabled the border in css but needs to hardcode the border styles
  cell.format('border-top', '1pt solid #000000');
  cell.format('border-right', '1pt solid #000000');
  cell.format('border-bottom', '1pt solid #000000');
  cell.format('border-left', '1pt solid #000000');
  deepOptimize(cell);
  return cell;
}

// Quill's stock TableContainer.insertColumn()/insertRow() (quill/formats/table.js)
// create a bare cell via `this.scroll.create(TableCell.blotName, value)` and
// never optimize() it - harmless for the old one-line Block cell (a line IS
// content), but our new cell is an empty Container until optimize() grows
// its default line, so without this patch a freshly inserted column/row
// would render as an empty, unenterable <td>.
(TableContainer.prototype as any).insertColumn = function (this: any, index: number): void {
  const [body] = this.descendant(TableBody);
  if (body == null || body.children.head == null) {
    return;
  }
  body.children.forEach((row: any) => {
    const ref = row.children.at(index);
    const value = TableCell.formats(row.children.head.domNode);
    row.insertBefore(createCell(this.scroll, value), ref);
  });
};

(TableContainer.prototype as any).insertRow = function (this: any, index: number): void {
  const [body] = this.descendant(TableBody);
  if (body == null || body.children.head == null) {
    return;
  }
  const id = tableId();
  const row = this.scroll.create('table-row');
  body.children.head.children.forEach(() => {
    row.appendChild(createCell(this.scroll, id));
  });
  const ref = body.children.at(index);
  body.insertBefore(row, ref);
};

// ─────────────────────────────────────────────────────────────────────────
// Per-row "+ / -" controls rendered beside every table row (including the
// heading row - see insertHeadingRow() above), so a table's row count can
// keep changing after it's been inserted - confirmInsertTable() below only
// ever sizes a table once, at creation time.
//
// The buttons are real DOM elements, but they are never appended inside
// quill.root (`.ql-editor`) itself - only content that lives there is
// picked up by getSemanticHTML()'s DOM-based serialization (see the big
// comment on stripCellInstanceMarkers() above), so anything living there
// would leak straight into the saved HTML/payload. Instead this overlay is
// a sibling of quill.root, inside quill.container, absolutely positioned
// on top of the editor, and rebuilt every time the document, the
// selection, or the editor's own size changes.
const ROW_CONTROLS_CLASS = 'aura-table-row-controls';
const CELL_BG_CLEAR_CLASS = 'aura-table-cell-bg-clear';

// Splices a brand new row, with the same column count as `afterRow`,
// directly below it. Deliberately does NOT reuse TableContainer.prototype.insertRow
// above - that copies its cell count from the table's FIRST row
// (body.children.head), which is wrong here whenever the clicked row isn't
// the first one and the first row is a single colspan heading cell (see
// insertHeadingRow()) - this instead always matches the row actually
// clicked. columnsInRow() (above, used by balanceCells) sums each cell's
// colSpan rather than counting cells, so clicking "+" on the heading row
// itself (one cell, colspan = the real column count) still yields the
// correct column count here - the new row gets that many separate,
// non-merged cells, just like every ordinary data row, never a second
// merged/colspan row copying the heading's shape.
function insertRowAfterRowBlot(quill: Toolbar['quill'], afterRow: any): void {
  const body = afterRow.parent;
  const columnCount = columnsInRow(afterRow);
  if (!body || columnCount < 1) {
    return;
  }

  const newRowId = tableId();
  const newRow: any = quill.scroll.create('table-row');
  for (let i = 0; i < columnCount; i++) {
    newRow.appendChild(createCell(quill.scroll, newRowId));
  }
  body.insertBefore(newRow, afterRow.next || undefined);
  optimizeUpward(newRow);

  const table = body.parent;
  if (table && typeof table.balanceCells === 'function') {
    table.balanceCells();
  }

  notifyQuillChanged(quill);
}

// Removes one specific row (heading or ordinary), refusing to leave a
// table with zero rows - an empty table has nowhere left for the cursor to
// go.
function deleteRowBlot(quill: Toolbar['quill'], row: any): void {
  const body = row.parent;
  if (!body || body.children.length <= 1) {
    showEditorWarning('A table must keep at least one row.');
    return;
  }

  const table = body.parent;
  row.remove();

  if (table && typeof table.balanceCells === 'function') {
    table.balanceCells();
  }

  notifyQuillChanged(quill);
}

// Builds/repositions one editor's whole set of row controls from scratch.
// Cheap enough to rerun on every change - a filled-in report table is at
// most 20 rows (the insert-table dialog's own cap) - and far simpler than
// diffing against whatever was rendered last time.
function renderRowControls(quill: Toolbar['quill'], overlay: HTMLElement): void {
  overlay.innerHTML = '';

  const containerRect = quill.container.getBoundingClientRect();
  const rows = Array.from(quill.root.querySelectorAll('table > tbody > tr')) as HTMLElement[];

  rows.forEach((rowEl) => {
    const rowBlot = (Quill as any).find(rowEl);
    if (!rowBlot) {
      return;
    }

    const rowRect = rowEl.getBoundingClientRect();
    const group = document.createElement('div');
    group.className = `${ROW_CONTROLS_CLASS}__group`;
    group.style.top = `${rowRect.top - containerRect.top + rowRect.height / 2}px`;
    // Sits just past the row's own right edge (which is the table's right
    // edge, since a row always spans its whole table) - the .ql-editor
    // padding-right rule in report-editor.component.scss reserves room there so this
    // never overlaps the table's own last column.
    group.style.left = `${rowRect.right - containerRect.left + 6}px`;

    const addButton = document.createElement('button');
    addButton.type = 'button';
    addButton.className = `${ROW_CONTROLS_CLASS}__btn ${ROW_CONTROLS_CLASS}__btn--add`;
    addButton.title = 'Add row below';
    addButton.textContent = '+';
    addButton.addEventListener('mousedown', (event) => {
      event.preventDefault();
      event.stopPropagation();
      insertRowAfterRowBlot(quill, rowBlot);
    });

    const removeButton = document.createElement('button');
    removeButton.type = 'button';
    removeButton.className = `${ROW_CONTROLS_CLASS}__btn ${ROW_CONTROLS_CLASS}__btn--remove`;
    removeButton.title = 'Delete row';
    removeButton.textContent = '−';
    removeButton.addEventListener('mousedown', (event) => {
      event.preventDefault();
      event.stopPropagation();
      deleteRowBlot(quill, rowBlot);
    });

    group.appendChild(addButton);
    group.appendChild(removeButton);
    overlay.appendChild(group);
  });
}

// Mirrors renderRowControls() above, but keyed on coloured cells instead of
// rows: one small "x" pinned to the top-right corner of every <td> that
// currently carries a cell-background colour (see CellBackgroundAttributor
// near the top of this file and armBackgroundPaint()/applyBackgroundColor()
// below), letting a single cell's colour be cleared without having to
// re-paint the whole row/column it came from. Rebuilt on the same
// text-change/selection-change/resize triggers attachTableRowControls()
// already wires up for the row controls, so a colour cleared here removes
// its own button on the very next render - no manual cleanup needed.
function renderCellBackgroundClearControls(quill: Toolbar['quill'], overlay: HTMLElement): void {
  overlay.innerHTML = '';

  const containerRect = quill.container.getBoundingClientRect();
  const cells = Array.from(quill.root.querySelectorAll('table td')) as HTMLElement[];

  cells.forEach((cellEl) => {
    // CellBackgroundAttributor is a StyleAttributor writing this exact
    // inline style, so its presence is a reliable "has this been coloured"
    // check with no other code path to false-positive against.
    if (!cellEl.style.backgroundColor) {
      return;
    }
    const cellBlot = (Quill as any).find(cellEl);
    if (!cellBlot) {
      return;
    }

    const rect = cellEl.getBoundingClientRect();
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `${CELL_BG_CLEAR_CLASS}__btn`;
    button.title = 'Remove background colour';
    button.textContent = '×';
    button.style.top = `${rect.top - containerRect.top + 2}px`;
    button.style.left = `${rect.right - containerRect.left - 16}px`;
    button.addEventListener('mousedown', (event) => {
      event.preventDefault();
      event.stopPropagation();
      // A falsy value here removes the attribute (parchment's
      // AttributorStore.attribute()) rather than writing the literal
      // string "false" - the same convention Quill's own format(name,
      // false) calls use to unset a format.
      cellBlot.format('cell-background', false);
      notifyQuillChanged(quill);
    });
    overlay.appendChild(button);
  });
}

// Hover tooltips for the toolbar. Quill renders its buttons/pickers with no
// title, and several of the custom table icons look alike, so each one gets
// a native `title` describing what it does. Keys are the toolbar selectors
// Quill generates from quillModules.toolbar.container (a button is
// `.ql-<format>`, a value button adds `[value=...]`, a picker is
// `.ql-picker.ql-<format>` whose visible part is `.ql-picker-label`).
const TOOLBAR_TOOLTIPS: Record<string, string> = {
  '.ql-size .ql-picker-label': 'Font size',
  'button.ql-bold': 'Bold',
  'button.ql-italic': 'Italic',
  'button.ql-underline': 'Underline',
  'button.ql-strike': 'Strikethrough',
  'button.ql-list[value="ordered"]': 'Numbered list',
  'button.ql-list[value="bullet"]': 'Bulleted list',
  '.ql-align .ql-picker-label': 'Text alignment',
  '.ql-color .ql-picker-label': 'Text colour',
  'button.ql-table': 'Insert table (or remove the table the cursor is in)',
  'button.ql-cellBackground': 'Cell background colour - pick a colour, then click a cell',
  'button.ql-rowBackground': 'Row background colour - pick a colour, then click a row',
  'button.ql-columnBackground': 'Column background colour - pick a colour, then click a column',
  'button.ql-tableBorders': 'Table borders - place the cursor inside a table first',
  'button.ql-auditDescriptions': 'Insert audit descriptions',
  'button.ql-clean': 'Clear formatting',
};

const ALIGN_ITEM_TOOLTIPS: Record<string, string> = {
  '': 'Align left',
  center: 'Align centre',
  right: 'Align right',
  justify: 'Justify',
};

function attachToolbarTooltips(quill: Toolbar['quill']): void {
  const toolbar = quill.getModule('toolbar') as Toolbar | undefined;
  const container = toolbar?.container;
  if (!container) {
    return;
  }
  for (const [selector, text] of Object.entries(TOOLBAR_TOOLTIPS)) {
    container.querySelectorAll<HTMLElement>(selector).forEach((el) => {
      el.title = text;
      el.setAttribute('aria-label', text);
    });
  }
  container.querySelectorAll<HTMLElement>('.ql-align .ql-picker-item').forEach((item) => {
    const text = ALIGN_ITEM_TOOLTIPS[item.getAttribute('data-value') ?? ''];
    if (text) {
      item.title = text;
    }
  });
}

// Wires up the row-controls overlay for one editor instance. Called once
// per <quill-editor>, right after ngx-quill creates its underlying Quill
// (see (onEditorCreated) in report-editor.component.html) - tables can be inserted into
// ANY of them, since the 'table' toolbar button and quillModules config is
// shared across every editor on the page.
//
// Watches the editor's own container size via ResizeObserver rather than a
// global `window.resize` listener - refreshTreeAndFormPreservingValues()
// (see confirmAddSection()/deleteCustomSection() below) deep-clones the
// WHOLE node tree on every custom-section add/delete, which - since
// report-editor.component.html's <p-tree> has no [trackBy] - destroys and recreates
// EVERY <quill-editor> on the page, not just the changed one, re-running
// this function each time. A window-level listener would accumulate one
// extra copy per refresh; a ResizeObserver scoped to this editor's own
// container is torn down along with that same DOM subtree instead.
function attachTableRowControls(quill: Toolbar['quill']): void {
  const container = quill.container as HTMLElement;
  if (getComputedStyle(container).position === 'static') {
    container.style.position = 'relative';
  }

  const overlay = document.createElement('div');
  overlay.className = ROW_CONTROLS_CLASS;
  container.appendChild(overlay);

  const bgClearOverlay = document.createElement('div');
  bgClearOverlay.className = CELL_BG_CLEAR_CLASS;
  container.appendChild(bgClearOverlay);

  let frame: number | null = null;
  const scheduleRender = (): void => {
    if (frame != null) {
      return;
    }
    frame = requestAnimationFrame(() => {
      frame = null;
      renderRowControls(quill, overlay);
      renderCellBackgroundClearControls(quill, bgClearOverlay);
    });
  };

  quill.on('text-change', scheduleRender);
  quill.on('selection-change', scheduleRender);

  const resizeObserver = new ResizeObserver(() => scheduleRender());
  resizeObserver.observe(container);

  scheduleRender();
}
// ─────────────────────────────────────────────────────────────────────────

// Walks up from whatever blot the cursor is actually in (a TableCellLine, or
// a ListItem nested even deeper for a bulleted line) to the enclosing cell.
// Quill's own module code assumes `quill.getLine()` returns the cell itself,
// true only when a cell was one line - see getTable() below.
function findTableCell(blot: any): any {
  let current = blot;
  while (current != null && current.statics?.blotName !== TableCell.blotName) {
    current = current.parent;
  }
  return current ?? null;
}

// Replaces Quill's own Table.prototype.getTable(): same [table, row, cell,
// offset] contract, but walks up to the real cell instead of assuming
// quill.getLine() lands on it directly (see findTableCell() above).
(TableModule.prototype as any).getTable = function (this: any, range?: any): [any, any, any, number] {
  const selection = range ?? this.quill.getSelection();
  if (selection == null) {
    return [null, null, null, -1];
  }
  const [line, offset] = this.quill.getLine(selection.index);
  const cell = line ? findTableCell(line) : null;
  if (cell == null) {
    return [null, null, null, -1];
  }
  const row = cell.parent;
  const table = row.parent.parent;
  return [table, row, cell, offset];
};

// Replaces Quill's own Table.prototype.insertTable(): the stock version
// inserts a flat Delta of `\n` characters tagged {table: rowId}, relying on
// each one becoming its own one-line cell directly - impossible now that a
// cell is a real multi-line Container (see the comment above TableCell).
// Built the same way insertHeadingRow() below builds its row: by
// constructing every blot directly, since there's no way to hand a
// Container fresh text through a Delta insert the way a Block could take it.
(TableModule.prototype as any).insertTable = function (this: any, rows: number, columns: number): void {
  const range = this.quill.getSelection();
  if (range == null) {
    return;
  }

  const scroll = this.quill.scroll;
  const tableContainer = scroll.create('table-container');
  const tableBody = scroll.create('table-body');
  tableContainer.appendChild(tableBody);

  for (let r = 0; r < rows; r++) {
    const rowId = tableId();
    const row = scroll.create('table-row');
    for (let c = 0; c < columns; c++) {
      row.appendChild(createCell(scroll, rowId));
    }
    tableBody.appendChild(row);
  }

  const [ref] = this.quill.getLine(range.index);
  const parent = ref ? ref.parent : scroll;
  parent.insertBefore(tableContainer, ref || undefined);

  // See the comment above notifyQuillChanged() below - a raw quill.update()
  // renders this correctly but doesn't reliably push it into the bound
  // FormControl/signal.
  notifyQuillChanged(this.quill);
  this.quill.setSelection(range.index, Quill.sources.SILENT);
  this.balanceTables();
};

// Build one heading row with one cell that spans every column.
function insertHeadingRow(quill: Toolbar['quill'], columnCount: number, headingText: string): void {
  const tableModule = quill.getModule('table') as TableModule;
  const [table] = tableModule.getTable() as any[];
  const firstRow = table?.rows()[0];
  if (!table || !firstRow) {
    return;
  }

  // Give the heading its OWN row id, so Quill never fuses it with row one.
  const headingRowId = tableId();

  // Make the cell, then force it to grow its one default line before typing
  // into it - a freshly created cell is an empty Container (see TableCell
  // above), and inserting text straight into an empty Container has nowhere
  // valid to put it (Parchment would just drop in a bare text node that
  // fails the cell's allowedChildren check and gets discarded on the next
  // optimize() pass) instead of landing in a real line.
  const headingCell = createCell(firstRow.scroll, headingRowId);
  const headingLine = headingCell.children.head;
  headingLine.insertAt(0, headingText);
  headingLine.formatAt(0, headingText.length, 'bold', true);
  headingLine.formatAt(0, headingText.length, 'color', '#FFFFFF');
  headingLine.format('align', 'center');

  // Cell-wide formats still belong on the cell itself, not the line inside it.
  headingCell.format('table-heading-cell', 'true');
  headingCell.format('colspan', columnCount);
  headingCell.format('cell-background', '#0B2A63');

  // Make the row, put the cell inside it, right above the first normal row.
  const headingRow = firstRow.scroll.create('table-row');
  headingRow.appendChild(headingCell);
  firstRow.parent.insertBefore(headingRow, firstRow);

  // Put the cursor in the first normal cell.
  const firstCell = firstRow.children.head;
  if (firstCell) {
    quill.setSelection(firstCell.offset(quill.scroll), 0, 'silent');
  }
}

// Quill ships an icon for 'table' but not for these three cell/row/column
// colour actions, so register a matching grid-based glyph (same visual
// language as Quill's own icon set) for each - a highlighted cell, row, or
// column - registered once at module load, before any editor is created.
const quillIcons = Quill.import('ui/icons') as Record<string, string>;
quillIcons['cellBackground'] =
  '<svg viewbox="0 0 18 18"><rect class="ql-stroke" height="12" width="12" x="3" y="3"></rect>' +
  '<line class="ql-stroke" x1="3" x2="15" y1="7" y2="7"></line>' +
  '<line class="ql-stroke" x1="3" x2="15" y1="11" y2="11"></line>' +
  '<line class="ql-stroke" x1="7" x2="7" y1="3" y2="15"></line>' +
  '<line class="ql-stroke" x1="11" x2="11" y1="3" y2="15"></line>' +
  '<rect class="ql-fill" height="4" width="4" x="7" y="7"></rect></svg>';
quillIcons['rowBackground'] =
  '<svg viewbox="0 0 18 18"><rect class="ql-stroke" height="12" width="12" x="3" y="3"></rect>' +
  '<line class="ql-stroke" x1="3" x2="15" y1="7" y2="7"></line>' +
  '<line class="ql-stroke" x1="3" x2="15" y1="11" y2="11"></line>' +
  '<line class="ql-stroke" x1="7" x2="7" y1="3" y2="15"></line>' +
  '<line class="ql-stroke" x1="11" x2="11" y1="3" y2="15"></line>' +
  '<rect class="ql-fill" height="4" width="12" x="3" y="7"></rect></svg>';
quillIcons['columnBackground'] =
  '<svg viewbox="0 0 18 18"><rect class="ql-stroke" height="12" width="12" x="3" y="3"></rect>' +
  '<line class="ql-stroke" x1="3" x2="15" y1="7" y2="7"></line>' +
  '<line class="ql-stroke" x1="3" x2="15" y1="11" y2="11"></line>' +
  '<line class="ql-stroke" x1="7" x2="7" y1="3" y2="15"></line>' +
  '<line class="ql-stroke" x1="11" x2="11" y1="3" y2="15"></line>' +
  '<rect class="ql-fill" height="12" width="4" x="7" y="3"></rect></svg>';
// Plain grid glyph (no highlighted cell/row/column) - this button is about
// the whole table's border system, not one cell/row/column's fill colour.
quillIcons['tableBorders'] =
  '<svg viewbox="0 0 18 18"><rect class="ql-stroke" height="12" width="12" x="3" y="3"></rect>' +
  '<line class="ql-stroke" x1="3" x2="15" y1="7" y2="7"></line>' +
  '<line class="ql-stroke" x1="3" x2="15" y1="11" y2="11"></line>' +
  '<line class="ql-stroke" x1="7" x2="7" y1="3" y2="15"></line>' +
  '<line class="ql-stroke" x1="11" x2="11" y1="3" y2="15"></line></svg>';

// Clipboard-with-checklist glyph for the "Insert audit description" button -
// opens the AuditDescriptionPickerComponent dialog (see
// handleAuditDescriptionsButton above) so a picked scope/job description can
// be dropped straight into the report text at the cursor.
quillIcons['auditDescriptions'] =
  '<svg viewbox="0 0 18 18"><path class="ql-stroke" d="M6 3H4.8A1.8 1.8 0 0 0 3 4.8v10.4A1.8 1.8 0 0 0 4.8 17h8.4a1.8 1.8 0 0 0 1.8-1.8V4.8A1.8 1.8 0 0 0 13.2 3H12"></path>' +
  '<rect class="ql-stroke" height="3" width="6" x="6" y="1.5" rx="0.8"></rect>' +
  '<path class="ql-stroke" d="M6.3 9.5 7.5 10.7 10 8.2"></path>' +
  '<line class="ql-stroke" x1="6" x2="12" y1="13" y2="13"></line></svg>';

// The TableCell/TableRow/TableContainer blot triple for wherever the cursor
// currently sits, or null when it isn't inside a table at all. The table
// module's own .d.ts mistypes the first tuple element as the module class
// itself rather than the TableContainer blot it actually is at runtime, so
// the destructure below is cast rather than fought.
function getCurrentTableCell(quill: Toolbar['quill']): { table: any; row: any; cell: any } | null {
  const tableModule = quill.getModule('table') as TableModule;
  const [table, row, cell] = tableModule.getTable() as any[];
  return cell ? { table, row, cell } : null;
}

// Forces ngx-quill to re-read getSemanticHTML() and push the result into the
// bound FormControl/ngModel. Needed because format() below changes a cell's
// DOM style directly (through Quill's own attribute system, not a raw hack),
// and that kind of change never raises Quill's own change detection on its
// own, unlike a normal formatted keystroke.
function notifyQuillChanged(quill: Toolbar['quill']): void {
  console.log('notifyQuillChanged', quill);
  quill.update('user');
  const contents = quill.getContents();
  quill.emitter.emit('text-change', contents, contents, 'user');
}

// Opens the browser's native colour picker (no extra UI to build/maintain)
// and reports back whatever colour the user commits to.
function pickColor(onPick: (hex: string) => void): void {
  const input = document.createElement('input');
  input.type = 'color';
  input.style.position = 'fixed';
  input.style.opacity = '0';
  input.style.pointerEvents = 'none';
  document.body.appendChild(input);
  input.addEventListener(
    'change',
    () => {
      onPick(input.value);
      input.remove();
    },
    { once: true },
  );
  input.addEventListener('blur', () => input.remove(), { once: true });
  input.click();
}

function requireCurrentCell(quill: Toolbar['quill']): ReturnType<typeof getCurrentTableCell> {
  const ctx = getCurrentTableCell(quill);
  if (!ctx) {
    showEditorWarning('Place the cursor inside a table cell first.');
  }
  return ctx;
}

// ─────────────────────────────────────────────────────────────────────────
// Cell/row/column background colouring - paint-bucket style: pick a colour,
// then click the cell/row/column to fill. One armed pick per editor at a
// time, tracked here rather than on the quill instance itself so tearing
// down an editor (see refreshTreeAndFormPreservingValues()) can't leave a
// stale entry behind - a WeakMap key disappears with its quill instance.
type BackgroundTarget = 'cell' | 'row' | 'column';

interface PendingPaint {
  cleanup: () => void;
}
const pendingPaintByQuill = new WeakMap<object, PendingPaint>();

function cancelPendingPaint(quill: Toolbar['quill']): void {
  pendingPaintByQuill.get(quill)?.cleanup();
  pendingPaintByQuill.delete(quill);
}

// Expands the clicked cell into the full set `target` calls for. Row/column
// reuse the exact TableCell.row()/table()/cellOffset() helpers above -
// table.cells(offset) can return null for a row that's short a cell (e.g. a
// colspan heading row), which applyBackgroundColor's own `if (cell)` guard
// below skips over.
function cellsForTarget(cell: any, target: BackgroundTarget): { forEach(callback: (cell: any) => void): void } {
  if (target === 'cell') {
    return [cell];
  }
  if (target === 'row') {
    return cell.row().children;
  }
  return cell.table().cells(cell.cellOffset());
}

// Paints every cell in `cells`, then syncs the editor's bound value.
// cell.format(...) goes through our registered CellBackgroundAttributor
// above, so - unlike a raw domNode.style write - the colour survives being
// saved and reloaded.
function applyBackgroundColor(quill: Toolbar['quill'], cells: { forEach(callback: (cell: any) => void): void }, color: string): void {
  cells.forEach((cell) => {
    if (cell) {
      cell.format('cell-background', color);
    }
  });
  notifyQuillChanged(quill);
}

// The native <input type="color"> dialog (see pickColor above) is
// OS-controlled - it closes itself the instant a colour is confirmed, and
// nothing in JS can keep it open while the user then clicks a table cell
// elsewhere on the page. This floating badge is the on-screen stand-in that
// actually stays visible for that step, so the colour pick still reads as
// "in progress" right up until it's applied. Appended to quill.container,
// the same live DOM node attachTableRowControls() already forces to
// position:relative for its own row-controls overlay below.
function createPaintBadge(container: HTMLElement, color: string): HTMLElement {
  const badge = document.createElement('div');
  badge.className = 'aura-table-paint-badge';

  const swatch = document.createElement('span');
  swatch.className = 'aura-table-paint-badge__swatch';
  swatch.style.backgroundColor = color;

  const label = document.createElement('span');
  label.textContent = 'Click a cell to apply';

  badge.appendChild(swatch);
  badge.appendChild(label);
  container.appendChild(badge);
  return badge;
}

// Arms `quill` to apply `color` (as `target`) to whichever cell the user
// clicks next - anywhere in this editor, not just wherever the caret
// currently sits. A miss (click outside any table cell) or Escape cancels
// outright rather than leaving the pick armed, so a stale pick can never
// silently apply itself to some unrelated later click.
function beginPaintArm(quill: Toolbar['quill'], target: BackgroundTarget, color: string): void {
  const root = quill.root as HTMLElement;
  const container = quill.container as HTMLElement;
  root.classList.add('aura-table-paint-armed');
  const badge = createPaintBadge(container, color);

  const disarm = (): void => {
    root.classList.remove('aura-table-paint-armed');
    badge.remove();
    root.removeEventListener('click', onClick, true);
    document.removeEventListener('keydown', onKeydown, true);
    pendingPaintByQuill.delete(quill);
  };

  const onClick = (event: MouseEvent): void => {
    // The per-cell "remove background colour" button (see
    // renderCellBackgroundClearControls above) sits inside this same
    // capture-phase path - a click there is an unrelated cleanup action,
    // not a paint target, so leave this pick armed rather than consuming
    // or misapplying it to whatever cell the button happens to sit over.
    if ((event.target as HTMLElement).closest?.(`.${CELL_BG_CLEAR_CLASS}__btn`)) {
      return;
    }
    const td = (event.target as HTMLElement).closest?.('td');
    const cell = td ? (Quill as any).find(td) : null;
    disarm();
    if (!cell || cell.statics?.blotName !== TableCell.blotName) {
      showEditorWarning('Click inside a table cell to apply the colour.');
      return;
    }
    applyBackgroundColor(quill, cellsForTarget(cell, target), color);
  };

  const onKeydown = (event: KeyboardEvent): void => {
    if (event.key === 'Escape') {
      disarm();
    }
  };

  root.addEventListener('click', onClick, true);
  document.addEventListener('keydown', onKeydown, true);
  pendingPaintByQuill.set(quill, { cleanup: disarm });
}

// Entry point for the cellBackground/rowBackground/columnBackground toolbar
// buttons below. Cancels any pick already armed on this editor first, so
// re-clicking a button (the same one, or a different one) never leaves two
// listeners fighting over the next click.
function armBackgroundPaint(quill: Toolbar['quill'], target: BackgroundTarget): void {
  cancelPendingPaint(quill);
  pickColor((color) => beginPaintArm(quill, target, color));
}

// Same cursor-must-be-in-a-table guard requireCurrentCell serves above,
// before handing off to the component's dialog (see openTableBordersDialogCallback).
function handleTableBordersButton(quill: Toolbar['quill']): void {
  if (requireCurrentCell(quill)) {
    openTableBordersDialog(quill);
  }
}

// ─────────────────────────────────────────────────────────────────────────
// Word-style "Borders and Shading" presets, applied to the whole table the
// cursor is currently inside.
type BorderPreset = 'all' | 'outside' | 'inside' | 'none' | 'top' | 'bottom' | 'left' | 'right' | 'insideHorizontal' | 'insideVertical';
type BorderLineStyle = 'solid' | 'dashed' | 'dotted' | 'double';

interface BorderChoice {
  style: BorderLineStyle;
  width: number;
  color: string;
}

function borderEdgeValue(choice: BorderChoice): string {
  return `${choice.width}pt ${choice.style} ${choice.color}`;
}

// Walks `row`'s children to the cell sitting at `offset` (same column-index
// walk applyBorderPreset() uses for row.children.head/.next), so callers
// never assume column indexes line up across rows of different width - a
// short/misaligned neighbour (e.g. a heading row's single colspan cell)
// simply runs out of children and yields null instead of grabbing the wrong
// cell.
function cellAtOffset(row: any, offset: number): any {
  let cell = row?.children?.head ?? null;
  let i = 0;
  while (cell && i < offset) {
    cell = cell.next;
    i += 1;
  }
  return cell;
}

// The `.ql-editor table{border-collapse:collapse}` rule from quill.snow.css
// means two adjacent cells don't each draw their own border line - they
// share ONE physical line, and when their border-* formats disagree on that
// shared line, the browser's border-conflict resolution (CSS2.1 17.6.2.1)
// picks a winner by DOM order (same width/style => the earlier cell in the
// table, i.e. the row above or the column to the left, wins the tie). Since
// setCellBorders() below only ever wrote to the ONE cell being edited, an
// edge whose neighbour still held an old conflicting value (typically still
// solid black from the initial "All Borders" preset) would keep showing the
// NEIGHBOUR's border instead of the one just set - this is exactly why
// painting a single cell's border color used to "not stick" on its top/left
// edge specifically (the neighbour above/left usually wins that tie) while
// appearing to work fine on bottom/right (this cell usually wins THAT tie).
// Mirroring the same value onto the neighbour's opposite edge keeps both
// sides of every shared line in agreement, so there's no conflict left for
// the browser to resolve either way.
function mirrorEdge(neighbor: any, attrName: string, value: string): void {
  if (neighbor) {
    neighbor.format(attrName, value);
  }
}

function neighborAbove(cell: any): any {
  const row = cell.row();
  return row?.prev ? cellAtOffset(row.prev, cell.cellOffset()) : null;
}

function neighborBelow(cell: any): any {
  const row = cell.row();
  return row?.next ? cellAtOffset(row.next, cell.cellOffset()) : null;
}

// Writes whichever edges of one cell are actually provided - `undefined`
// means "leave this edge exactly as it already is" (a previously-applied
// custom border, or the table's own default grid line from creation) rather
// than touching it at all. An edge that IS provided still always needs an
// explicit value (a real line, or NO_BORDER_VALUE, never left unset) - see
// the big comment above BorderTopAttributor for why leaving a TARGETED edge
// unset would just let the theme's default grid line show through instead
// of actually suppressing it.
//
// Every written edge also mirrors onto whichever neighbouring cell shares
// that same collapsed border line (see mirrorEdge() above) - without this,
// only the edges where THIS cell happens to win the browser's tie-break
// would ever visibly change.
function setCellBorders(cell: any, top?: string, right?: string, bottom?: string, left?: string): void {
  if (top !== undefined) {
    cell.format('border-top', top);
    mirrorEdge(neighborAbove(cell), 'border-bottom', top);
  }
  if (right !== undefined) {
    cell.format('border-right', right);
    mirrorEdge(cell.next, 'border-left', right);
  }
  if (bottom !== undefined) {
    cell.format('border-bottom', bottom);
    mirrorEdge(neighborBelow(cell), 'border-top', bottom);
  }
  if (left !== undefined) {
    cell.format('border-left', left);
    mirrorEdge(cell.prev, 'border-right', left);
  }
}

// Resolves "outside"/"inside" purely from a cell's position within its OWN
// row - row.prev/row.next for its top/bottom edge, cell.prev/cell.next for
// its left/right edge - the same row-local check columnsInRow()/
// balanceCells() above already rely on, rather than lining up column
// indexes across rows of different width. That alignment doesn't exist for
// a heading row's single colspan cell, so anything column-index-based would
// misjudge that row's edges; row-local prev/next never has this problem,
// since a row's own first/last cell is always its true left/right boundary
// regardless of what any other row looks like.
//
// Outside/Inside/Top/Bottom/Left/Right are ADDITIVE, not a full reset: each
// only ever writes the edge(s) it actually represents (outer edges for
// Outside, shared/interior edges for Inside, a single boundary edge for
// Top/Bottom/Left/Right) and leaves every other edge completely untouched -
// whatever border those edges already had (a custom one, or just the
// table's default grid line from creation) keeps showing exactly as before.
// Only All (every edge) and None (every edge, explicitly cleared) touch the
// whole table.
function applyBorderPreset(quill: Toolbar['quill'], preset: BorderPreset, choice: BorderChoice): void {
  const ctx = getCurrentTableCell(quill);
  if (!ctx) {
    return;
  }

  const edge = borderEdgeValue(choice);

  ctx.table.rows().forEach((row: any) => {
    const isTopRow = row.prev == null;
    const isBottomRow = row.next == null;

    let cell = row.children.head;
    while (cell) {
      const isLeftCell = cell.prev == null;
      const isRightCell = cell.next == null;

      let top: string | undefined;
      let right: string | undefined;
      let bottom: string | undefined;
      let left: string | undefined;

      if (preset === 'all') {
        top = right = bottom = left = edge;
      } else if (preset === 'none') {
        top = right = bottom = left = NO_BORDER_VALUE;
      } else if (preset === 'outside') {
        if (isTopRow) {
          top = edge;
        }
        if (isBottomRow) {
          bottom = edge;
        }
        if (isLeftCell) {
          left = edge;
        }
        if (isRightCell) {
          right = edge;
        }
      } else if (preset === 'inside') {
        if (!isTopRow) {
          top = edge;
        }
        if (!isBottomRow) {
          bottom = edge;
        }
        if (!isLeftCell) {
          left = edge;
        }
        if (!isRightCell) {
          right = edge;
        }
      } else if (preset === 'top') {
        if (isTopRow) {
          top = edge;
          // right = NO_BORDER_VALUE;
          // bottom = NO_BORDER_VALUE;
          // left = NO_BORDER_VALUE;
        }
        // else {
        //   top = NO_BORDER_VALUE;
        //   right = NO_BORDER_VALUE;
        //   bottom = NO_BORDER_VALUE;
        //   left = NO_BORDER_VALUE;
        // }
      } else if (preset === 'bottom') {
        if (isBottomRow) {
          bottom = edge;
          // top = NO_BORDER_VALUE;
          // right = NO_BORDER_VALUE;
          // left = NO_BORDER_VALUE;
        }
        // else {
        //   top = NO_BORDER_VALUE;
        //   right = NO_BORDER_VALUE;
        //   bottom = NO_BORDER_VALUE;
        //   left = NO_BORDER_VALUE;
        // }
      } else if (preset === 'left') {
        if (isLeftCell) {
          left = edge;
          // right = NO_BORDER_VALUE;
          // top = NO_BORDER_VALUE;
          // bottom = NO_BORDER_VALUE;
        }
        // else {
        //   top = NO_BORDER_VALUE;
        //   right = NO_BORDER_VALUE;
        //   bottom = NO_BORDER_VALUE;
        //   left = NO_BORDER_VALUE;
        // }
      } else if (preset === 'right') {
        if (isRightCell) {
          right = edge;
          // left = NO_BORDER_VALUE;
        }
        // else {
        //   top = NO_BORDER_VALUE;
        //   right = NO_BORDER_VALUE;
        //   bottom = NO_BORDER_VALUE;
        //   left = NO_BORDER_VALUE;
        // }
      }

      else if (preset === 'insideHorizontal') {
        // The horizontal grid lines BETWEEN rows only - every row's bottom
        // edge except the last (setCellBorders() already mirrors this onto
        // the row below's top edge, so that doesn't need setting here too).
        if (!isBottomRow) {
          bottom = edge;
        }
        // Any interior vertical line must be explicitly cleared, no matter
        // what it was set to before, so the table never shows a stray
        // column divider once "Inside Horizontal" is chosen. The table's
        // true outer left/right edge (isLeftCell/isRightCell) is left
        // untouched - that is the outside border, not an inside line.
        if (!isRightCell) {
          right = NO_BORDER_VALUE;
        }
        if (!isLeftCell) {
          left = NO_BORDER_VALUE;
        }
      } else if (preset === 'insideVertical') {
        // The vertical grid lines BETWEEN columns only - every cell's right
        // edge except the row's last cell (mirrored onto the next cell's
        // left edge by setCellBorders()).
        if (!isRightCell) {
          right = edge;
        }
        // Symmetric to insideHorizontal above: clear every interior
        // horizontal line explicitly, leaving the true outer top/bottom
        // edge (isTopRow/isBottomRow) untouched.
        if (!isTopRow) {
          top = NO_BORDER_VALUE;
        }
        if (!isBottomRow) {
          bottom = NO_BORDER_VALUE;
        }
      }

      setCellBorders(cell, top, right, bottom, left);
      cell = cell.next;
    }
  });

  notifyQuillChanged(quill);
}

// Applies one uniform border (all 4 edges, same value) to every cell in
// `cells` - the border equivalent of paintCells() above. A separate, simpler
// action from applyBorderPreset(): this always writes the same value to
// every edge of the given selection, never resolving outer/inner edges.
function paintBorders(quill: Toolbar['quill'], cells: { forEach(callback: (cell: any) => void): void }, value: string): void {
  cells.forEach((cell) => {
    if (cell) {
      setCellBorders(cell, value, value, value, value);
    }
  });
  notifyQuillChanged(quill);
}

function borderCurrentCell(quill: Toolbar['quill'], value: string): void {
  const ctx = requireCurrentCell(quill);
  if (ctx) {
    paintBorders(quill, [ctx.cell], value);
  }
}

function borderCurrentRow(quill: Toolbar['quill'], value: string): void {
  const ctx = requireCurrentCell(quill);
  if (ctx) {
    paintBorders(quill, ctx.row.children, value);
  }
}

function borderCurrentColumn(quill: Toolbar['quill'], value: string): void {
  const ctx = requireCurrentCell(quill);
  if (ctx) {
    paintBorders(quill, ctx.table.cells(ctx.cell.cellOffset()), value);
  }
}
// ─────────────────────────────────────────────────────────────────────────

// Quill's own 'table enter' binding (quill/modules/keyboard.js) intercepts
// EVERY Enter press inside a table and, except right at the table's
// absolute start/end, does nothing at all - there was no such thing as "a
// second line in this cell" for it to create. Now that a cell can hold more
// than one line (see the big comment above TableCell), replace it: keep
// letting Enter escape the table only for the narrow case of a single 1x1
// table (there's nowhere else in the table to type into instead), and
// otherwise just split the current line/list item in place - the same
// generic Parchment split() every other line in the document already uses
// for Enter.
//
// This deliberately does NOT reuse Quill's own Delta-based handleEnter()
// (used everywhere else Enter is pressed): that inserts '\n' tagged with
// every currently-active block format, which would include {table: rowId} -
// and 'table' is no longer a line-level blot now that TableCell is a
// Container, so the Delta pipeline would have no single valid line type to
// build for it (see the comment above insertTable() for the same reason
// insertTable() itself had to move off Delta-based insertion).
const keyboardModule = Quill.import('modules/keyboard') as any;
keyboardModule.DEFAULTS.bindings['table enter'].handler = function (this: any, range: any): void {
  const tableModule = this.quill.getModule('table') as TableModule;
  const [, row, cell] = tableModule.getTable(range) as any[];
  if (!cell) {
    return;
  }

  const [line, offset] = this.quill.getLine(range.index);
  if (!line) {
    return;
  }

  const atCellStart = line === cell.children.head && offset === 0;
  const atCellEnd = line === cell.children.tail && offset === line.length();
  const isOnlyCellInTable = row.prev == null && row.next == null && cell.prev == null && cell.next == null;

  if (isOnlyCellInTable && (atCellStart || atCellEnd)) {
    const table = cell.table();
    const index = table.offset(this.quill.scroll) + (atCellStart ? 0 : table.length());
    this.quill.updateContents(new Delta().retain(index).insert('\n'), Quill.sources.USER);
    this.quill.setSelection(index + (atCellStart ? 1 : 0), Quill.sources.SILENT);
    return;
  }

  // force=true: without it, split() at offset 0 or at the line's own length
  // just returns the existing line/its neighbour without creating anything -
  // exactly the two most common cursor positions (an empty cell, or the end
  // of what's already been typed), so skipping `force` here would silently
  // reintroduce the original "Enter does nothing" bug for those spots.
  line.split(offset, true);
  // See the comment above notifyQuillChanged() below - a raw quill.update()
  // renders this correctly but doesn't reliably push it into the bound
  // FormControl/signal.
  notifyQuillChanged(this.quill);
  this.quill.setSelection(range.index + 1, Quill.sources.SILENT);
};
// ─────────────────────────────────────────────────────────────────────────

// Quill's stock 'list empty enter' binding (quill/modules/keyboard.js) is
// tried BEFORE 'table enter' above ever gets a look-in for this exact
// keypress: Quill's keyboard module tries every binding matching the key in
// the order its defaults object declares them, stopping at the first whose
// handler doesn't return `true` - and 'list empty enter' (pressing Enter on
// an EMPTY bullet/numbered item) is declared earlier than 'table enter', so
// it wins even when that empty item lives inside one of our table cells.
// Its stock handler calls quill.formatLine(..., {list: false}), which calls
// ListItem.prototype.format('list', false) - Quill's own generic blot
// format() responds to clearing a blot's own block-TYPE format by
// replaceWith()ing it with Quill's stock 'block' paragraph, NOT our
// TableCellLine. That stock Block isn't in ListContainer.allowedChildren OR
// TableCell.allowedChildren (both only admit blots this file registered),
// so the very next optimize() pass unwraps the ListContainer around it,
// finds the same stock Block still disallowed one level up, and unwraps the
// TableCell too - cascading all the way up through TableRow and splitting
// the whole table in two. This is the exact same "a stock Quill blot doesn't
// fit our Container-based cell hierarchy" problem 'table enter' above
// already exists to avoid for Enter itself; 'outdent backspace' below hits
// the identical call (Backspace at the start of a list item) for the same
// reason.
//
// Fix: when the current line is a list item living inside one of our table
// cells, convert it to a TableCellLine directly instead of letting either
// stock handler clear 'list' the normal way - splitting the surrounding list
// in two around the exited item, the same way a plain top-level list would
// already split around it. Outside a table, defer entirely to Quill's own
// stock behaviour, unchanged.
function exitListItemInCell(quill: Toolbar['quill'], cell: any, item: any): void {
  const container = item.parent;
  const replacement = quill.scroll.create('table-cell-line');
  cell.insertBefore(replacement, container.next || undefined);
  item.moveChildren(replacement);
  // Anything built directly outside Quill's normal typing pipeline - like
  // every other blot this file constructs by hand (createCell(),
  // insertHeadingRow(), insertColumn()/insertRow()) - needs its OWN
  // deepOptimize() call to grow its default Break child: Quill's usual
  // MutationObserver-driven cascade, which does this for typed content,
  // never sees a blot spliced in this way as "newly mutated". Skipping it
  // here left `replacement` a genuinely childless <p> whenever the exited
  // item had no real content yet (the common empty-bullet case) - collapsing
  // to zero height and leaving nothing for the caret to land in, which reads
  // as "the line vanished/the table broke" even though the blot tree itself
  // was still structurally valid.
  deepOptimize(replacement);

  // Anything still after this item in the same list becomes its own list,
  // positioned right after the new paragraph.
  const itemsAfter: any[] = [];
  let sibling = item.next;
  while (sibling) {
    const following = sibling.next;
    itemsAfter.push(sibling);
    sibling = following;
  }
  if (itemsAfter.length > 0) {
    const newContainer = quill.scroll.create('list-container') as any;
    cell.insertBefore(newContainer, container.next || undefined);
    itemsAfter.forEach((following: any) => newContainer.appendChild(following));
    deepOptimize(newContainer);
  }

  item.remove();
  if (!container.children.head) {
    container.remove();
  }
  optimizeUpward(cell);
  // See the comment above notifyQuillChanged() below - a raw quill.update()
  // renders this correctly but doesn't reliably push it into the bound
  // FormControl/signal, same reason paste needs it above.
  notifyQuillChanged(quill);
  quill.setSelection(replacement.offset(quill.scroll), Quill.sources.SILENT);
}

function findListItemInCell(quill: Toolbar['quill'], index: number): { cell: any; item: any } | null {
  const [item] = quill.getLine(index);
  const container = item?.parent;
  const cell = container?.parent;
  if (!container || container.statics?.blotName !== ListContainer.blotName || !cell || cell.statics?.blotName !== TableCell.blotName) {
    return null;
  }
  return { cell, item };
}

const stockListEmptyEnter = keyboardModule.DEFAULTS.bindings['list empty enter'].handler;
keyboardModule.DEFAULTS.bindings['list empty enter'].handler = function (this: any, range: any, context: any): any {
  const found = findListItemInCell(this.quill, range.index);
  if (!found) {
    return stockListEmptyEnter.call(this, range, context);
  }
  exitListItemInCell(this.quill, found.cell, found.item);
};

const stockOutdentBackspace = keyboardModule.DEFAULTS.bindings['outdent backspace'].handler;
keyboardModule.DEFAULTS.bindings['outdent backspace'].handler = function (this: any, range: any, context: any): any {
  // Mirrors the stock handler's own branching (quill/modules/keyboard.js) -
  // only its 'clear list format' branch is unsafe inside one of our cells;
  // its 'outdent' branch just changes an indent attribute and is untouched.
  if (context.format.indent != null || context.format.list == null) {
    return stockOutdentBackspace.call(this, range, context);
  }
  const found = findListItemInCell(this.quill, range.index);
  if (!found) {
    return stockOutdentBackspace.call(this, range, context);
  }
  exitListItemInCell(this.quill, found.cell, found.item);
};
// ─────────────────────────────────────────────────────────────────────────

// Mirrors the backend enum AURA.Models.PlaceholderTemplateKeyType - every node
// returned by the API is one of these three kinds.
export enum PlaceholderKeyType {
  Heading = 1,
  SubHeading = 2,
  PlaceholderKey = 3,
}

// Shape of one node inside the backend's `placeholderTemplateKeys` tree.
export interface PlaceholderTemplateKeyDto {
  placeholderTemplateKeyId: number;
  keyName: string | null;
  keyCode: string | null;
  placeholder: string | null;
  value: string | null;
  displayOrder: number;
  keyType: number;
  inputType: number;
  isRequired: boolean;
  helpText: string | null;
  occurrenceCount: number;
  children: PlaceholderTemplateKeyDto[];
  // Real Word heading depth (1-9) from the backend. Null for a normal
  // placeholder, or for an old heading the backend hasn't reparsed yet.
  headingLevel?: number | null;
  // Populated only for a node built from a previously-saved custom
  // section/paragraph (see AuditService.MergeCustomSectionsIntoTree on the
  // backend) - absent/false for a real PlaceholderTemplateKey node.
  isCustom?: boolean;
  clientId?: string | null;
  parentClientId?: string | null;
  parentPlaceholderTemplateKeyId?: number | null;
  insertAfterClientId?: string | null;
  insertAfterPlaceholderTemplateKeyId?: number | null;
  customBlockType?: 'Section' | 'Paragraph' | null;
}

// Client-side working copy of a backend node, extended with everything needed
// to support custom (frontend-only, never a real database row) sections and
// paragraphs added after the template was fetched. `children` is narrowed to
// this same extended type (rather than the base DTO's) so the whole cloned
// tree - including nodes inserted later - is uniformly Editable.
export interface EditablePlaceholderTemplateKeyDto extends PlaceholderTemplateKeyDto {
  children: EditablePlaceholderTemplateKeyDto[];
  isCustom?: boolean;
  clientId?: string;
  parentClientId?: string | null;
  parentPlaceholderTemplateKeyId?: number | null;
  insertAfterClientId?: string | null;
  insertAfterPlaceholderTemplateKeyId?: number | null;
  customBlockType?: 'Section' | 'Paragraph';
  // Word heading depth (1-9) for a section node. `PlaceholderKeyType` only
  // distinguishes Heading/SubHeading/PlaceholderKey, which isn't enough to
  // express arbitrarily nested custom subsections - this carries the actual
  // depth. Nodes that predate this field (every existing backend node) fall
  // back through getHeadingLevel() instead of having it backfilled here.
  headingLevel?: number;
}

// Shape of `response.data` from GET /Audit/getPlaceholderTemplate/{id}.
export interface PlaceholderTemplateData {
  placeHolderTemplateId: number;
  templateName: string;
  templateFileName: string;
  keyCount: number;
  placeholderTemplateKeys: PlaceholderTemplateKeyDto[];
}

// The backend wraps every response the same way (SuccessOrErrorResponseDTO).
interface GetPlaceholderTemplateApiResponse {
  statusCode: number;
  data: PlaceholderTemplateData | null;
  errorMessage: string | null;
}

// Mirrors the backend enum Cygnus.Aura.Shared.Enums.ReportStatus (sent as a number).
export enum ReportStatus {
  Draft = 1,
  InReview = 2, // at Report.currentReviewLevel (1, 2, 3, ...)
  Rejected = 3, // by the reviewer at currentReviewLevel
  Approved = 4, // by the last level - final
  Published = 5, // by the report team lead - final
}

// Shape of `response.data` from GET /Audit/getReport/{reportId}
// (AURA.ViewModels.ReportDetailsResponseVm): the report's own header plus the
// template tree already filled in with THIS report's values and custom sections.
export interface ReportDetailsData {
  reportId: number;
  reportName: string;
  status: ReportStatus;
  /** Review level the report is at (1, 2, ...); null while Draft. */
  currentReviewLevel: number | null;
  createdBy: string;
  /** The preparer (Reports.PreparedById) - the only auditor who may edit / submit. */
  preparedById: number;
  preparedByName: string;
  createdAt: string;
  updatedAt: string | null;
  template: PlaceholderTemplateData;
}

interface GetReportApiResponse {
  statusCode: number;
  data: ReportDetailsData | null;
  errorMessage: string | null;
}

// Shape of `response.data` from POST /Audit/reports/{reportId}/submit
// (AURA.ViewModels.SubmitReportResponseVm).
interface SubmitReportData {
  reportId: number;
  status: ReportStatus;
  currentReviewLevel: number | null;
  reportReviewId: number;
  levelNumber: number;
  attemptNumber: number;
  reviewerId: number;
  reviewerName: string;
  requestedAt: string;
}

interface SubmitReportApiResponse {
  statusCode: number;
  data: SubmitReportData | null;
  errorMessage: string | null;
}

// Shape of `response.data` from POST /Audit/reports (AURA.ViewModels.ReportResponseVm).
interface CreateReportApiResponse {
  statusCode: number;
  data: { reportId: number; reportName: string; status: ReportStatus } | null;
  errorMessage: string | null;
}

// Shape this component prepares for the "save filled-in values" endpoint.
// `values` only ever carries real, already-existing backend placeholder keys;
// anything added client-side after load travels separately in
// `customSections` instead of pretending to be a database row.
export interface PlaceholderValuesSubmitPayload {
  placeHolderTemplateId: number;

  values: {
    placeholderTemplateKeyId: number;
    value: string;
  }[];

  customSections: {
    clientId: string;
    heading: string;
    headingLevel: number;
    displayOrder: number;
    parentPlaceholderTemplateKeyId: number | null;
    parentClientId: string | null;
    insertAfterPlaceholderTemplateKeyId: number | null;
    insertAfterClientId: string | null;
    paragraphs: {
      clientId: string;
      label: string;
      value: string;
      displayOrder: number;
    }[];
  }[];
}

// Shape of the 202 body returned by POST /Audit/addReportValues/{reportId}
// (AURA.ViewModels.GenerateReportAcceptedViewModel). Backend serializes as
// camelCase, but both casings are tolerated defensively.
export interface GenerateReportAcceptedViewModel {
  reportId: number;
  templateId: number;
  generateReportEventsPath: string;
  message: string;
}

// Mirrors the backend enum AURA.Program.ReportGenerationStatus - sent as a
// plain number since no JsonStringEnumConverter is registered.
export enum ReportGenerationStatus {
  InProgress = 1,
  Completed = 2,
  Failed = 3,
}

// Shape of each SSE "notifications" event payload
// (AURA.Program.ReportGenerationNotification). generatedFileName is only
// populated once generationStatus is Completed.
export interface ReportGenerationNotification {
  templateId: number;
  message: string;
  generationStatus: number;
  createdAt: string;
  generatedFileName: string | null;
}

@Component({
  selector: 'app-report-editor',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    TreeModule,
    TextareaModule,
    ButtonModule,
    CardModule,
    MessageModule,
    ProgressSpinnerModule,
    ProgressBarModule,
    ToastModule,
    DialogModule,
    InputTextModule,
    FormsModule,
    QuillModule,
    AuditDescriptionPickerComponent,
    ReviewCommentThreadComponent,
    DrawIconComponent,],
  providers: [MessageService],
  templateUrl: './report-editor.component.html',
  styleUrl: './report-editor.component.scss',
})
export class ReportEditorComponent implements OnInit, OnDestroy {
  // Exposed so the HTML template can compare `node.data.keyType` against these
  // names instead of hardcoding the raw numbers 1/2/3.
  readonly PlaceholderKeyType = PlaceholderKeyType;

  // ── Review mode (?mode=review) ─────────────────────────────────────
  // A reviewer sees the report READ-ONLY (no toolbar, no Save/Submit, no
  // add/delete section) and can only leave Word-style comments beside each
  // heading / placeholder / custom section / custom paragraph. Outside review
  // mode the same comments are still shown, read-only, to the preparer.
  readonly isReviewMode = signal(false);

  // Quill with no toolbar - used for every read-only field in review mode.
  readonly reviewQuillModules = { toolbar: false };

  private readonly reviewComments = inject(ReviewCommentsService);

  // The logged-in reviewer's open attempt (POST review/start); null until
  // started, or when this auditor may not review the report.
  readonly reviewSession = this.reviewComments.session;
  readonly reviewCanWrite = this.reviewComments.canWrite;
  readonly reviewHasUnsavedChanges = this.reviewComments.hasUnsavedChanges;
  // Why the reviewer cannot comment (not their level, not submitted, ...).
  readonly reviewAccessError = signal<string | null>(null);
  readonly reviewSaving = signal(false);

  // Reviewer Submit dialog: Approve / Reject + optional overall comment.
  readonly ReviewDecision = ReviewDecision;
  readonly reviewSubmitDialogVisible = signal(false);
  readonly reviewDecisionChoice = signal<ReviewDecision.Approved | ReviewDecision.Rejected | null>(null);
  readonly reviewOverallComment = signal('');
  readonly reviewSessionCommentCount = computed(() => this.reviewComments.sessionComments().length);
  // Resolve / Reopen drafts on the reviewer's own Addressed comments.
  readonly reviewDecisionCounts = this.reviewComments.decisionCounts;
  // Approve only with no new comments and nothing reopened (the backend checks the same).
  readonly reviewCanApprove = computed(
    () => this.reviewSessionCommentCount() === 0 && this.reviewDecisionCounts().reopened === 0,
  );

  // Pared down from Quill's default toolbar to only the formatting that
  // survives being inserted into the generated Word document - font names,
  // sub/superscript, indent, blockquote/code-block, and link/image/video/
  // formula don't map cleanly into that output. `size` (see SizeStyle above)
  // and `color` both keep Quill's built-in picker UI - inline font-size and
  // color map to Word just like any other run formatting. `table: true`
  // turns on Quill's built-in table module; the 'table' toolbar button (with
  // Quill's own icon) is wired to toggleQuillTable() below since the module
  // has no click behaviour of its own. `cellBackground`/`rowBackground`/
  // `columnBackground` arm a paint-bucket pick (see armBackgroundPaint
  // above) that shades whichever cell, row, or column the user clicks next -
  // see CellBackgroundAttributor above for how the colour survives being
  // saved and reloaded instead of degrading into a text highlight.
  readonly quillModules = {
    toolbar: {
      container: [
        [{ size: SizeStyle.whitelist }],
        ['bold', 'italic', 'underline', 'strike'],
        [{ list: 'ordered' }, { list: 'bullet' }],
        [{ align: [] }],
        [{ color: [] }],
        ['table'],
        ['cellBackground', 'rowBackground', 'columnBackground'],
        ['tableBorders'],
        ['auditDescriptions'],
        ['clean'],
      ],
      handlers: {
        table(this: Toolbar) {
          handleTableButton(this.quill);
        },
        cellBackground(this: Toolbar) {
          armBackgroundPaint(this.quill, 'cell');
        },
        rowBackground(this: Toolbar) {
          armBackgroundPaint(this.quill, 'row');
        },
        columnBackground(this: Toolbar) {
          armBackgroundPaint(this.quill, 'column');
        },
        tableBorders(this: Toolbar) {
          handleTableBordersButton(this.quill);
        },
        auditDescriptions(this: Toolbar) {
          handleAuditDescriptionsButton(this.quill);
        },
      },
    },
    table: true,
    // See matchTableCell()/stripUnsafeRowAttribute() above for why table
    // cells need their own clipboard matchers instead of relying on Quill's
    // generic ones - without these, reloading (or refreshTreeAndFormPreservingValues()
    // re-parsing) a previously-saved table value would silently wipe every
    // cell's text.
    clipboard: {
      matchers: [
        ['td', matchTableCell],
        ['tr', stripUnsafeRowAttribute],
      ],
    },
  };

  // Values and custom sections belong to a REPORT (one template -> many
  // reports), so this page always works on a reportId: the template endpoint
  // is only used to read the template's name when creating a new report.
  private readonly templateApiUrl = `${environment.apiBaseUrl}/Audit/getPlaceholderTemplate`;
  private readonly createReportApiUrl = `${environment.apiBaseUrl}/Audit/reports`;
  private readonly reportApiUrl = `${environment.apiBaseUrl}/Audit/getReport`;
  private readonly saveApiUrl = `${environment.apiBaseUrl}/Audit/addReportValues`;
  // POST {submitReviewApiUrl}/{reportId}/submit - sends the report to its reviewer.
  private readonly submitReviewApiUrl = `${environment.apiBaseUrl}/Audit/reports`;

  // The report currently open in the editor (header only - its tree lives in
  // templateData()/editableKeys() exactly as before).
  reportData = signal<Omit<ReportDetailsData, 'template'> | null>(null);

  // Submitted (InReview at any level), finally Approved or Published - the
  // preparer can no longer Save/Submit (the backend also answers 409 on save).
  readonly isReportLocked = computed(() => {
    const status = this.reportData()?.status;
    return status === ReportStatus.InReview || status === ReportStatus.Approved || status === ReportStatus.Published;
  });

  // Logged-in auditor (JWT AuditorId, kept in the user store).
  private readonly currentUserId = inject(Store).selectSignal(selectUserId);

  // The report came back Rejected and the logged-in auditor is its preparer:
  // they may Mark Addressed / Undo the reviewers' comments (saved at once).
  // The backend checks the same rules (403 / 409).
  readonly canAddressComments = computed(() => {
    const report = this.reportData();
    return !this.isReviewMode()
      && !!report
      && report.status === ReportStatus.Rejected
      && report.preparedById === this.currentUserId();
  });

  readonly isReportRejected = computed(() => this.reportData()?.status === ReportStatus.Rejected);

  // "X of Y comments addressed" for the Rejected banner.
  readonly addressProgress = this.reviewComments.addressProgress;

  // Nobody edits the report's content while it is being reviewed (any level)
  // or once it is approved: the reviewer only comments, and the preparer
  // gets it back only when a reviewer rejects it. Drives the read-only Quill
  // fields and hides every editing tool (add/delete section, Save/Submit).
  readonly isReadOnly = computed(() => this.isReviewMode() || this.isReportLocked());

  // True only for a Submit click: once that click's save + report generation
  // completes, the report is sent for review. A Save click leaves it Draft.
  private readonly submitAfterGeneration = signal(false);
  readonly submittingForReview = signal(false);

  readonly ReportGenerationStatus = ReportGenerationStatus;

  private eventSource: EventSource | null = null;

  loading = signal(false);
  saving = signal(false);
  errorMessage = signal<string | null>(null);
  treeNodes = signal<TreeNode[]>([]);
  templateData = signal<PlaceholderTemplateData | null>(null);

  // The editable working copy of the backend's key tree - a deep clone taken
  // once when the template loads, then mutated locally (insert/delete custom
  // sections) without ever touching `templateData()`'s original response.
  // Both the PrimeNG tree and the reactive form are rebuilt from this signal.
  editableKeys = signal<EditablePlaceholderTemplateKeyDto[]>([]);

  // Control keys (see getControlKey()) of every node currently at the root of
  // `editableKeys()` - recomputed alongside `treeNodes()` so the template can
  // decide which heading rows get an "Add Section After" button without
  // mutating the node data itself.
  rootControlKeys = signal<Set<string>>(new Set());

  // 'edit' = the placeholder tree/form below; 'processing' = the accepted
  // message + live SSE notifications panel shown once the save request has
  // been accepted (202) and report generation has been enqueued.
  phase = signal<'edit' | 'processing'>('edit');
  accepted = signal<GenerateReportAcceptedViewModel | null>(null);
  notifications = signal<ReportGenerationNotification[]>([]);
  sseConnectionError = signal(false);

  // The most recently received notification decides the overall outcome -
  // every earlier one is just a step along the way (see report-editor.component.html).
  readonly firstFailedNotification = computed<ReportGenerationNotification | null>(() => {
    const list = this.notifications();
    return list.find(notification => notification.generationStatus === ReportGenerationStatus.Failed) || null;
  });

  readonly reportGenerationFinished = computed(() => {
    const status = this.firstFailedNotification()?.generationStatus;
    return status === ReportGenerationStatus.Completed || status === ReportGenerationStatus.Failed;
  });

  readonly reportGenerationFailed = computed(() => this.firstFailedNotification()?.generationStatus === ReportGenerationStatus.Failed);

  // Add-custom-section dialog state.
  showAddSectionDialog = signal(false);
  addSectionAfterNode = signal<EditablePlaceholderTemplateKeyDto | null>(null);
  newSectionHeading = signal('');
  newSectionParagraphLabel = signal('Paragraph');
  newSectionParagraphValue = signal('');

  // Add-custom-subsection inline editor state - unlike the sibling dialog
  // above, this renders inline in the tree (see report-editor.component.html) directly
  // under the section it's nested under, and only one can be open at once:
  // opening a new one just overwrites `subsectionParentNode`.
  subsectionParentNode = signal<EditablePlaceholderTemplateKeyDto | null>(null);
  newSubsectionHeading = signal('');
  newSubsectionHeadingLevel = signal(2);
  newSubsectionParagraphLabel = signal('');
  newSubsectionParagraphValue = signal('');

  // Insert-table dialog state.
  showTableDialog = signal(false);
  tableRows = signal(3);
  tableColumns = signal(3);
  includeTableHeading = signal(false);
  tableHeadingText = signal('');
  activeTableQuill: Toolbar['quill'] | null = null;

  // Audit-description-picker dialog state - remembers which editor was
  // active when the dialog opened, so the picker's (add) output (see
  // onAuditDescriptionsAdded below) knows where to insert the selection.
  showAuditDescriptionsDialog = signal(false);
  activeAuditDescriptionsQuill: Toolbar['quill'] | null = null;

  // Borders & Shading dialog state - the dialog stays open across actions
  // (no Apply/Cancel step): every preset/cell/row/column button below applies
  // immediately using whatever style/width/colour is currently set. See
  // applyBorderPreset()/paintBorders() above for how these become real
  // per-cell CSS.
  showTableBordersDialog = signal(false);
  tableBorderStyle = signal<BorderLineStyle>('solid');
  tableBorderWidthPt = signal(1);
  tableBorderColor = signal('#000000');
  activeTableBordersQuill: Toolbar['quill'] | null = null;
  readonly tableBorderPresets: { label: string; value: BorderPreset }[] = [
    { label: 'All Borders', value: 'all' },
    { label: 'Outside Borders', value: 'outside' },
    { label: 'Inside Borders', value: 'inside' },
    { label: 'Top Border', value: 'top' },
    { label: 'Bottom Border', value: 'bottom' },
    { label: 'Left Border', value: 'left' },
    { label: 'Right Border', value: 'right' },
    { label: 'Inside Horizontal Border', value: 'insideHorizontal' },
    { label: 'Inside Vertical Border', value: 'insideVertical' },
    { label: 'No Border', value: 'none' },
  ];

  // One FormControl per PlaceholderKey node (existing or custom), keyed by
  // getControlKey() rather than the raw placeholderTemplateKeyId, since a
  // custom node has no real database id to key off of. Rebuilt fresh every
  // time a template is loaded or a custom section is inserted/deleted.
  valuesForm!: FormGroup;

  // Total number of placeholder textareas in the current template, and how
  // many of them currently have a non-blank value - drives the progress bar.
  totalPlaceholderCount = signal(0);
  filledPlaceholderCount = signal(0);
  progressPercent = computed(() => {
    const total = this.totalPlaceholderCount();
    return total === 0 ? 0 : Math.round((this.filledPlaceholderCount() / total) * 100);
  });

  // Recreated every time buildForm() runs, so it always tracks the FormGroup
  // that is currently on screen instead of a stale, already-replaced one.
  private valuesSub = new Subscription();

  constructor(
    private http: HttpClient,
    private fb: FormBuilder,
    private messageService: MessageService,
    private route: ActivatedRoute,
    private confirmSvc: ConfirmDialogService,
    private location: Location,
  ) {
    this.valuesForm = this.fb.group({});

    // Let the free function open THIS component's dialog.
    openTableDialogCallback = (quill) => this.openTableDialogForQuill(quill);
    openTableBordersDialogCallback = (quill) => this.openTableBordersDialogForQuill(quill);
    openAuditDescriptionsDialogCallback = (quill) => this.openAuditDescriptionsDialogForQuill(quill);
    showEditorWarningCallback = (message) =>
      this.messageService.add({ severity: 'warn', summary: 'Table', detail: message });
  }

  ngOnDestroy(): void {
    this.valuesSub.unsubscribe();
    this.eventSource?.close();
    showEditorWarningCallback = null;
  }

  // Two ways in:
  //   ?reportId=123 - open that existing report.
  //   ?id=540       - (template id, used by the template-upload and
  //                   final-report pages) create a NEW Draft report from that
  //                   template, then open it. The URL is then rewritten to
  //                   ?reportId=... so a refresh reopens the same report instead
  //                   of creating another one.
  ngOnInit(): void {
    this.isReviewMode.set(
      this.route.snapshot.queryParamMap.get(REPORT_EDITOR_MODE_QUERY_PARAM) === REPORT_EDITOR_MODES.Review,
    );
    // The comments store is app-wide - drop whatever an earlier report left in it.
    this.reviewComments.reset();

    const reportId = this.parseIdParam('reportId');
    if (reportId !== null) {
      this.loadReport(reportId);
      return;
    }

    // Review mode only ever opens an EXISTING report - never create one.
    if (this.isReviewMode()) {
      this.errorMessage.set('No report selected for review.');
      return;
    }

    const templateId = this.parseIdParam('id');
    if (templateId !== null) {
      this.createReportFromTemplate(templateId);
      return;
    }

    this.errorMessage.set('No report or template selected.');
  }

  private parseIdParam(name: string): number | null {
    const raw = this.route.snapshot.queryParamMap.get(name);
    const id = raw ? Number(raw) : NaN;
    return raw && !Number.isNaN(id) ? id : null;
  }

  // POST /Audit/reports needs only a name - it defaults to
  // "<template name> - <today>". The preparer is NOT sent: the backend takes
  // the logged-in auditor from the JWT and stores it as Reports.PreparedById.
  private createReportFromTemplate(templateId: number): void {
    this.loading.set(true);
    this.errorMessage.set(null);

    this.http.get<GetPlaceholderTemplateApiResponse>(`${this.templateApiUrl}/${templateId}`).pipe(
      switchMap((templateResponse) => {
        const templateName = templateResponse.data?.templateName ?? `Template ${templateId}`;
        const today = new Date().toISOString().slice(0, 10);
        return this.http.post<CreateReportApiResponse>(this.createReportApiUrl, {
          placeholderTemplateId: templateId,
          reportName: `${templateName} - ${today}`,
        });
      }),
    ).subscribe({
      next: (response) => {
        const reportId = response?.data?.reportId;
        if (!reportId) {
          this.loading.set(false);
          this.errorMessage.set(response?.errorMessage ?? 'Failed to create the report.');
          return;
        }

        // Remember the database report on the Generate Reports entry it was
        // created for, so that entry's "View Report" reopens this same report.
        const entryId = this.route.snapshot.queryParamMap.get(REPORT_EDITOR_ENTRY_QUERY_PARAM);
        const entry = entryId ? AUDIT_REPORTS.find(r => r.id === entryId) : undefined;
        if (entry) entry.backendReportId = reportId;

        // Swap ?id=<template> for ?reportId=<report> without a navigation.
        const path = this.location.path().split('?')[0];
        this.location.replaceState(path, `reportId=${reportId}`);

        this.loadReport(reportId);
      },
      error: (err) => {
        this.loading.set(false);
        this.errorMessage.set(this.readError(err, 'Failed to create the report. Please try again.'));
      },
    });
  }

  // Loads one report - its header plus the template tree already filled in
  // with this report's values and custom sections - then builds both the
  // PrimeNG tree and the reactive form controls from a deep-cloned, editable
  // copy of that tree. The original tree is kept untouched in `templateData()`.
  loadReport(reportId: number): void {
    this.loading.set(true);
    this.errorMessage.set(null);

    this.http.get<GetReportApiResponse>(`${this.reportApiUrl}/${reportId}`).subscribe({
      next: (response) => {
        this.loading.set(false);

        if (!response.data) {
          this.errorMessage.set(response.errorMessage ?? 'Report not found.');
          return;
        }

        const { template, ...reportHeader } = response.data;
        this.reportData.set(reportHeader);
        this.templateData.set(template);
        console.log('Loaded report', reportHeader.reportName, 'from template', template.templateName, 'with', template.keyCount, 'keys');

        const cloned = this.cloneTemplateKeys(template.placeholderTemplateKeys);
        this.editableKeys.set(cloned);
        this.buildForm(cloned);
        this.setTreeFromEditableKeys();

        this.loadReviewState(reportHeader.reportId);
      },
      error: (err) => {
        this.loading.set(false);
        this.errorMessage.set(this.readError(err, 'Failed to load the report. Please try again.'));
      },
    });
  }

  // The backend returns errors either wrapped ({ errorMessage }) or as a plain
  // string body (e.g. 404 / 409 from Results.NotFound / Results.Conflict).
  private readError(err: any, fallback: string): string {
    if (typeof err?.error === 'string' && err.error.trim()) return err.error;
    return err?.error?.errorMessage ?? fallback;
  }

  // Deep-clones the backend's key tree into an editable working copy - custom
  // sections/paragraphs get spliced into this clone later, never into the
  // original `PlaceholderTemplateKeyDto[]` the API returned.
  private cloneTemplateKeys(nodes: PlaceholderTemplateKeyDto[]): EditablePlaceholderTemplateKeyDto[] {
    const cloned = typeof structuredClone === 'function'
      ? structuredClone(nodes)
      : (JSON.parse(JSON.stringify(nodes)) as PlaceholderTemplateKeyDto[]);

    return cloned as EditablePlaceholderTemplateKeyDto[];
  }

  // Recursively turns the current editable key list into PrimeNG TreeNode[],
  // sorting siblings by DisplayOrder so the tree reads in the same order the
  // document was parsed in (with custom sections taking the fractional slot
  // they were inserted at).
  private mapNodesToTree(nodes: EditablePlaceholderTemplateKeyDto[]): TreeNode[] {
    return [...nodes]
      .sort((a, b) => a.displayOrder - b.displayOrder)
      .map((node) => ({
        key: this.getControlKey(node),
        label: node.keyName ?? node.placeholder ?? 'Untitled',
        data: node,
        expanded: true,
        children: node.children?.length ? this.mapNodesToTree(node.children) : [],
      }));
  }

  // Rebuilds `treeNodes()` and `rootControlKeys()` from `editableKeys()` -
  // called after the initial load and after every insert/delete of a custom
  // section so the tree and the "Add Section After" buttons stay in sync.
  private setTreeFromEditableKeys(): void {
    const built = this.mapNodesToTree(this.editableKeys());
    this.treeNodes.set(built);
    this.rootControlKeys.set(new Set(built.map((node) => node.key as string)));
  }

  // A node has no stable database id once it is custom, so every FormControl
  // (and every TreeNode key) is addressed through this instead of the raw
  // placeholderTemplateKeyId - "existing:1809" for a real backend key,
  // "custom:custom-paragraph-abc123" for one added on the client.
  private getControlKey(node: EditablePlaceholderTemplateKeyDto): string {
    return node.isCustom
      ? `custom:${node.clientId}`
      : `existing:${node.placeholderTemplateKeyId}`;
  }

  // Two nodes are "the same" node if they share a clientId (when either side
  // is custom) or the same placeholderTemplateKeyId (when both are existing
  // backend keys) - used to locate a node inside a siblings array without
  // relying on object identity, since editableKeys() is replaced wholesale on
  // every insert/delete.
  private sameNode(a: EditablePlaceholderTemplateKeyDto, b: EditablePlaceholderTemplateKeyDto): boolean {
    if (a.isCustom || b.isCustom) {
      return !!a.clientId && a.clientId === b.clientId;
    }
    return a.placeholderTemplateKeyId === b.placeholderTemplateKeyId;
  }

  // Walks the whole (nested) key list and adds one FormControl per
  // PlaceholderKey node - existing backend key or custom paragraph alike -
  // keyed by getControlKey() rather than the raw id. Headings/sub-headings
  // (including custom sections, which are KeyType.Heading) never get a
  // control since there is nothing for the auditor to fill in on them.
  private buildForm(nodes: EditablePlaceholderTemplateKeyDto[]): void {
    this.valuesSub.unsubscribe();
    this.valuesForm = this.fb.group({});

    let placeholderCount = 0;

    const addControls = (items: EditablePlaceholderTemplateKeyDto[]): void => {
      for (const item of items) {
        if (item.keyType === PlaceholderKeyType.PlaceholderKey) {
          placeholderCount++;
          this.valuesForm.addControl(
            this.getControlKey(item),
            this.fb.control(item.value ?? ''),
          );
        }

        if (item.children?.length) {
          addControls(item.children);
        }
      }
    };

    addControls(nodes);

    this.totalPlaceholderCount.set(placeholderCount);
    this.recalculateProgress();
    this.valuesSub = this.valuesForm.valueChanges.subscribe(() => this.recalculateProgress());
  }

  // Counts how many placeholder controls currently hold a non-blank value -
  // this is the "how many text areas are covered" count the progress bar shows.
  private recalculateProgress(): void {
    const values = Object.values(this.valuesForm.value);
    const filled = values.filter((value) => this.hasMeaningfulQuillContent(value)).length;
    this.filledPlaceholderCount.set(filled);
  }

  // Quill can produce HTML that carries formatting (an alignment class, an
  // empty <p><br></p>) but no visible content - this strips it down to its
  // rendered text to tell "actually filled in" apart from "still blank" for
  // both the progress bar and the submit payload. The returned string is
  // either the original, untouched HTML or '' - never the extracted text.
  private normalizeQuillHtml(value: unknown): string {
    if (typeof value !== 'string' || !value.trim()) {
      return '';
    }

    const container = document.createElement('div');
    container.innerHTML = value;

    const visibleText = (container.textContent ?? '')
      .replace(/\u00a0/g, ' ')
      .trim();

    return visibleText.length > 0 ? value.trim() : '';
  }

  // Template/progress helper: true once a Quill value normalizes to
  // something non-blank.
  private hasMeaningfulQuillContent(value: unknown): boolean {
    return this.normalizeQuillHtml(value).length > 0;
  }

  // Template helper: the FormControl bound to one placeholder node's textarea.
  // Accepts either the node itself (existing or custom paragraph) or an
  // already-computed control key, so callers that only have the key handy
  // (e.g. while flattening custom sections for submit) don't need to
  // reconstruct a node just to look up its control.
  getControl(nodeOrKey: EditablePlaceholderTemplateKeyDto | string): FormControl {
    const key = typeof nodeOrKey === 'string' ? nodeOrKey : this.getControlKey(nodeOrKey);
    return this.valuesForm.get(key) as FormControl;
  }

  // A section node's Word heading depth. Nodes created through the new
  // "Add Custom Subsection" editor always carry an explicit `headingLevel`;
  // every older node (every existing backend key, plus custom sections added
  // through the sibling "Add Section After" dialog before this field existed)
  // falls back to the depth implied by its keyType.
  getHeadingLevel(node: EditablePlaceholderTemplateKeyDto): number {
    if (typeof node.headingLevel === 'number') {
      return node.headingLevel;
    }
    return node.keyType === PlaceholderKeyType.Heading ? 1 : 2;
  }

  // Every heading level strictly deeper than `parentLevel`, up to Word's own
  // ceiling of Heading 9. The subsection heading is a plain text input (not
  // a Quill <h1>-<h6> format), so nothing caps this before 9. A Heading 9
  // parent has nothing deeper to offer, so this returns an empty list.
  getAllowedHeadingLevels(parentLevel: number): number[] {
    const levels: number[] = [];
    for (let level = parentLevel + 1; level <= 9; level++) {
      levels.push(level);
    }
    return levels;
  }

  // Template helper: whether the "Add Custom Subsection" button should be
  // enabled for this section node - false once it's too deep for Quill to
  // give its child a real heading tag (see getAllowedHeadingLevels() above).
  canAddSubsection(node: EditablePlaceholderTemplateKeyDto): boolean {
    return this.getAllowedHeadingLevels(this.getHeadingLevel(node)).length > 0;
  }

  // Opens the "add custom section" dialog for the root heading or sub-heading
  // the user clicked "Add Section After" beside, resetting the dialog's
  // fields back to their defaults first so a previous section's leftover
  // text never leaks in.
  openAddSectionDialog(afterNode: EditablePlaceholderTemplateKeyDto): void {
    this.addSectionAfterNode.set(afterNode);
    this.newSectionHeading.set('');
    this.newSectionParagraphLabel.set('Paragraph');
    this.newSectionParagraphValue.set('');
    this.showAddSectionDialog.set(true);
  }

  closeAddSectionDialog(): void {
    this.showAddSectionDialog.set(false);
    this.addSectionAfterNode.set(null);
  }

  // Save this editor, reset the box, and show it.
  openTableDialogForQuill(quill: Toolbar['quill']): void {
    this.activeTableQuill = quill;
    this.tableRows.set(3);
    this.tableColumns.set(3);
    this.includeTableHeading.set(false);
    this.tableHeadingText.set('');
    this.showTableDialog.set(true);
  }

  // Wires up the per-row +/- controls (see attachTableRowControls() above)
  // for whichever <quill-editor> ngx-quill just created - every one of them
  // shares the same table toolbar button, so every one needs this.
  onQuillEditorCreated(quill: Toolbar['quill']): void {
    attachTableRowControls(quill);
    attachToolbarTooltips(quill);
  }

  // Hide the box and forget the editor.
  closeTableDialog(): void {
    this.showTableDialog.set(false);
    this.activeTableQuill = null;
  }

  // Build the table, add the heading if asked, then close the box.
  confirmInsertTable(): void {
    const quill = this.activeTableQuill;
    if (!quill) {
      return;
    }

    // Put the cursor back where it was before the box opened.
    quill.focus();

    const rows = Math.min(20, Math.max(1, this.tableRows()));
    const columns = Math.min(10, Math.max(1, this.tableColumns()));

    const tableModule = quill.getModule('table') as TableModule;
    tableModule.insertTable(rows, columns);

    if (this.includeTableHeading()) {
      insertHeadingRow(quill, columns, this.tableHeadingText().trim());
    }

    // Tell Angular's form about the new table.
    notifyQuillChanged(quill);
    this.closeTableDialog();
  }

  // Save this editor, reset the box, and show it - same shape as
  // openTableDialogForQuill() above. Unlike that dialog, this one stays open
  // once an action runs (see closeTableBordersDialog() - only the dialog's
  // own Close button calls it), so the auditor can try several presets/
  // colours on the same table without reopening it each time.
  openTableBordersDialogForQuill(quill: Toolbar['quill']): void {
    this.activeTableBordersQuill = quill;
    this.tableBorderStyle.set('solid');
    this.tableBorderWidthPt.set(1);
    this.tableBorderColor.set('#000000');
    this.showTableBordersDialog.set(true);
  }

  closeTableBordersDialog(): void {
    this.showTableBordersDialog.set(false);
    this.activeTableBordersQuill = null;
  }

  // The single border value (e.g. "1pt solid #000000") every action below
  // writes, built from whatever style/width/colour is currently set in the
  // dialog.
  private currentBorderValue(): string {
    return borderEdgeValue({
      style: this.tableBorderStyle(),
      width: this.tableBorderWidthPt(),
      color: this.tableBorderColor(),
    });
  }

  // Whole-table preset - All/Outside/Inside/No Border. applyBorderPreset()
  // already syncs the bound FormControl/signal itself (via
  // notifyQuillChanged), same as every other cell-format action here.
  applyTableBorderPreset(preset: BorderPreset): void {
    const quill = this.activeTableBordersQuill;
    if (!quill) {
      return;
    }
    quill.focus();
    applyBorderPreset(quill, preset, {
      style: this.tableBorderStyle(),
      width: this.tableBorderWidthPt(),
      color: this.tableBorderColor(),
    });
  }

  // Uniform border on just the current cell/row/column - a separate, simpler
  // action from the whole-table presets above, not a scoped version of them.
  applyTableBorderToCurrentCell(): void {
    const quill = this.activeTableBordersQuill;
    if (quill) {
      quill.focus();
      borderCurrentCell(quill, this.currentBorderValue());
    }
  }

  applyTableBorderToCurrentRow(): void {
    const quill = this.activeTableBordersQuill;
    if (quill) {
      quill.focus();
      borderCurrentRow(quill, this.currentBorderValue());
    }
  }

  applyTableBorderToCurrentColumn(): void {
    const quill = this.activeTableBordersQuill;
    if (quill) {
      quill.focus();
      borderCurrentColumn(quill, this.currentBorderValue());
    }
  }

  openAuditDescriptionsDialogForQuill(quill: Toolbar['quill']): void {
    this.activeAuditDescriptionsQuill = quill;
    this.showAuditDescriptionsDialog.set(true);
  }

  closeAuditDescriptionsDialog(): void {
    this.showAuditDescriptionsDialog.set(false);
    this.activeAuditDescriptionsQuill = null;
  }

  // Inserts every selected item at the cursor in whichever editor the button
  // was clicked from, as its own block: bold title on top, its description
  // (if any) on the line below, with a blank line between items.
  onAuditDescriptionsAdded(selection: AuditDescriptionSelection): void {
    const quill = this.activeAuditDescriptionsQuill;
    const rows = selection.flat;

    if (quill && rows.length) {
      quill.focus();

      const delta = new Delta();
      rows.forEach(({ scopeName, jobName, kind, item }, i) => {
        if (i > 0) {
          delta.insert('\n');
        }
        delta.insert(`${scopeName} (scope) › ${jobName} (job)`, { italic: true, color: '#64748b' }).insert('\n');
        delta.insert(`${item.title} (${kind})`, { bold: true }).insert('\n');
        if (item.description) {
          delta.insert(item.description).insert('\n');
        }
      });

      insertContentDeltaAtSelection(quill, delta);
    }

    this.closeAuditDescriptionsDialog();
  }

  // ── Audit-description-picker dialog drag/resize ──────────────────────────
  // Same "grab a handle, mutate the floating panel's inline style directly"
  // approach as the add-rfi drawer's onResizeStart/onResize/onResizeEnd, just
  // generalised to all four edges plus free dragging since this is a floating
  // p-dialog rather than an edge-docked drawer.
  private descriptionPickerResizeDir: 'top' | 'right' | 'bottom' | 'left' | null = null;
  private descriptionPickerDragging = false;
  private descriptionPickerStartMouse = { x: 0, y: 0 };
  private descriptionPickerStartRect = { left: 0, top: 0, width: 0, height: 0 };

  private descriptionPickerPanel(): HTMLElement | null {
    return document.querySelector('.report-editor__description-picker-dialog') as HTMLElement | null;
  }

  // Switches the panel from PrimeNG's mask-centred position to an explicit
  // fixed left/top/width/height in viewport pixels, so dragging/resizing has
  // a fixed frame of reference to add mouse deltas to instead of fighting
  // whatever centring the dialog mask normally applies.
  private pinDescriptionPickerPanel(panel: HTMLElement): DOMRect {
    const rect = panel.getBoundingClientRect();
    panel.style.position = 'fixed';
    panel.style.margin = '0';
    panel.style.transform = 'none';
    panel.style.left = `${rect.left}px`;
    panel.style.top = `${rect.top}px`;
    panel.style.width = `${rect.width}px`;
    panel.style.height = `${rect.height}px`;
    return rect;
  }

  onDescriptionPickerDragStart(event: MouseEvent): void {
    const panel = this.descriptionPickerPanel();
    if (!panel) return;
    event.preventDefault();
    const rect = this.pinDescriptionPickerPanel(panel);
    this.descriptionPickerStartRect = { left: rect.left, top: rect.top, width: rect.width, height: rect.height };
    this.descriptionPickerStartMouse = { x: event.clientX, y: event.clientY };
    this.descriptionPickerDragging = true;
  }

  onDescriptionPickerResizeStart(event: MouseEvent, direction: 'top' | 'right' | 'bottom' | 'left'): void {
    const panel = this.descriptionPickerPanel();
    if (!panel) return;
    event.preventDefault();
    const rect = this.pinDescriptionPickerPanel(panel);
    this.descriptionPickerStartRect = { left: rect.left, top: rect.top, width: rect.width, height: rect.height };
    this.descriptionPickerStartMouse = { x: event.clientX, y: event.clientY };
    this.descriptionPickerResizeDir = direction;
  }

  @HostListener('document:mousemove', ['$event'])
  onDescriptionPickerPointerMove(event: MouseEvent): void {
    if (!this.descriptionPickerDragging && !this.descriptionPickerResizeDir) return;
    const panel = this.descriptionPickerPanel();
    if (!panel) return;

    const dx = event.clientX - this.descriptionPickerStartMouse.x;
    const dy = event.clientY - this.descriptionPickerStartMouse.y;
    const start = this.descriptionPickerStartRect;

    if (this.descriptionPickerDragging) {
      const maxLeft = window.innerWidth - 80;
      const maxTop = window.innerHeight - 80;
      panel.style.left = `${Math.min(maxLeft, Math.max(-(start.width - 80), start.left + dx))}px`;
      panel.style.top = `${Math.min(maxTop, Math.max(0, start.top + dy))}px`;
      return;
    }

    const MIN_WIDTH = 480;
    const MIN_HEIGHT = 360;
    const maxWidth = window.innerWidth - 40;
    const maxHeight = window.innerHeight - 40;

    switch (this.descriptionPickerResizeDir) {
      case 'right':
        panel.style.width = `${Math.min(maxWidth, Math.max(MIN_WIDTH, start.width + dx))}px`;
        break;
      case 'left': {
        const newWidth = Math.min(maxWidth, Math.max(MIN_WIDTH, start.width - dx));
        panel.style.width = `${newWidth}px`;
        panel.style.left = `${start.left + (start.width - newWidth)}px`;
        break;
      }
      case 'bottom':
        panel.style.height = `${Math.min(maxHeight, Math.max(MIN_HEIGHT, start.height + dy))}px`;
        break;
      case 'top': {
        const newHeight = Math.min(maxHeight, Math.max(MIN_HEIGHT, start.height - dy));
        panel.style.height = `${newHeight}px`;
        panel.style.top = `${start.top + (start.height - newHeight)}px`;
        break;
      }
    }
  }

  @HostListener('document:mouseup')
  onDescriptionPickerPointerUp(): void {
    this.descriptionPickerDragging = false;
    this.descriptionPickerResizeDir = null;
  }

  // Builds the new custom section (and its one starter paragraph) from the
  // dialog's fields, splices it into `editableKeys()` right after the
  // selected node - a root heading or a (necessarily nested) sub-heading -
  // then rebuilds the tree/form without losing any values the auditor has
  // already typed elsewhere.
  confirmAddSection(): void {
    const afterNode = this.addSectionAfterNode();
    const heading = this.newSectionHeading().trim();

    if (!afterNode || !heading) {
      return;
    }

    // Locates whichever array `afterNode` actually lives in - the root list
    // for a root heading, or its enclosing heading's `children` for a
    // sub-heading - so the new section becomes a sibling in the right place
    // instead of always landing at the top level.
    const context = this.findParentContext(this.editableKeys(), afterNode);
    if (!context) {
      return;
    }

    const { parent, siblings } = context;

    const sectionClientId = this.generateClientId('custom-section');
    const paragraphClientId = this.generateClientId('custom-paragraph');

    const displayOrder = this.calculateDisplayOrderForInsert(siblings, afterNode);

    const paragraphNode: EditablePlaceholderTemplateKeyDto = {
      placeholderTemplateKeyId: 0,
      keyName: this.newSectionParagraphLabel().trim() || 'Paragraph',
      keyCode: null,
      placeholder: null,
      value: this.newSectionParagraphValue(),
      displayOrder: 1000,
      keyType: PlaceholderKeyType.PlaceholderKey,
      inputType: 0,
      isRequired: false,
      helpText: null,
      occurrenceCount: 1,
      children: [],
      isCustom: true,
      clientId: paragraphClientId,
      parentClientId: sectionClientId,
      parentPlaceholderTemplateKeyId: null,
      insertAfterClientId: null,
      insertAfterPlaceholderTemplateKeyId: null,
      customBlockType: 'Paragraph',
    };

    console.log("paranode", paragraphNode);

    const sectionNode: EditablePlaceholderTemplateKeyDto = {
      placeholderTemplateKeyId: 0,
      keyName: heading,
      keyCode: null,
      placeholder: null,
      value: null,
      displayOrder,
      // Match the level of whatever it's inserted after, so it picks up the
      // same "report-editor__section-label--heading/--subheading" text style
      // instead of always rendering with the (bolder, bordered) heading look.
      keyType: afterNode.keyType === PlaceholderKeyType.SubHeading ? PlaceholderKeyType.SubHeading : PlaceholderKeyType.Heading,
      inputType: 0,
      isRequired: false,
      helpText: null,
      occurrenceCount: 1,
      children: [paragraphNode],
      isCustom: true,
      clientId: sectionClientId,
      // A root heading has no parent (`parent` is null); a sub-heading's
      // parent is whichever heading encloses it, so the new section nests
      // under that same heading as a sibling of the sub-heading.
      parentClientId: parent?.isCustom ? parent.clientId ?? null : null,
      parentPlaceholderTemplateKeyId: parent && !parent.isCustom ? parent.placeholderTemplateKeyId : null,
      insertAfterClientId: afterNode.isCustom ? afterNode.clientId ?? null : null,
      insertAfterPlaceholderTemplateKeyId: afterNode.isCustom ? null : afterNode.placeholderTemplateKeyId,
      customBlockType: 'Section',
    };

    this.editableKeys.set(this.insertNodeAfter(this.editableKeys(), afterNode, sectionNode));

    this.closeAddSectionDialog();
    this.refreshTreeAndFormPreservingValues();
  }

  // Recursively locates whichever array (the root list, or some ancestor's
  // `children`) currently contains `target`, and that array's owning parent
  // node (null if `target` is at the root) - used to insert a new sibling
  // in the correct place and to link it to the correct parent.
  private findParentContext(
    nodes: EditablePlaceholderTemplateKeyDto[],
    target: EditablePlaceholderTemplateKeyDto,
    parent: EditablePlaceholderTemplateKeyDto | null = null,
  ): { parent: EditablePlaceholderTemplateKeyDto | null; siblings: EditablePlaceholderTemplateKeyDto[] } | null {
    if (nodes.some((node) => this.sameNode(node, target))) {
      return { parent, siblings: nodes };
    }

    for (const node of nodes) {
      if (node.children?.length) {
        const found = this.findParentContext(node.children, target, node);
        if (found) {
          return found;
        }
      }
    }

    return null;
  }

  // Immutably rebuilds `nodes`, inserting `newNode` right after `afterNode`
  // in whichever array (root or nested `children`) `afterNode` is actually
  // found in.
  private insertNodeAfter(
    nodes: EditablePlaceholderTemplateKeyDto[],
    afterNode: EditablePlaceholderTemplateKeyDto,
    newNode: EditablePlaceholderTemplateKeyDto,
  ): EditablePlaceholderTemplateKeyDto[] {
    const index = nodes.findIndex((node) => this.sameNode(node, afterNode));

    if (index !== -1) {
      const updated = [...nodes];
      updated.splice(index + 1, 0, newNode);
      return updated;
    }

    return nodes.map((node) =>
      node.children?.length
        ? { ...node, children: this.insertNodeAfter(node.children, afterNode, newNode) }
        : node,
    );
  }

  // Opens the inline "Add Custom Subsection" editor underneath `parentNode`
  // (see report-editor.component.html), resetting its fields first so a previous node's
  // leftover text never leaks in. Only one editor is ever open at a time -
  // assigning `subsectionParentNode` implicitly closes whichever one was
  // open before, since the template only renders it for a single match.
  openSubsectionEditor(parentNode: EditablePlaceholderTemplateKeyDto): void {
    if (!this.canAddSubsection(parentNode)) {
      return;
    }

    const [defaultLevel] = this.getAllowedHeadingLevels(this.getHeadingLevel(parentNode));

    this.subsectionParentNode.set(parentNode);
    this.newSubsectionHeading.set('');
    this.newSubsectionHeadingLevel.set(defaultLevel);
    this.newSubsectionParagraphLabel.set('');
    this.newSubsectionParagraphValue.set('');
  }

  closeSubsectionEditor(): void {
    this.subsectionParentNode.set(null);
    this.newSubsectionHeading.set('');
    this.newSubsectionParagraphLabel.set('');
    this.newSubsectionParagraphValue.set('');
  }

  // Template helper: whether the inline editor currently open belongs to
  // this particular node - used to render it right under that node only.
  isSubsectionEditorOpenFor(node: EditablePlaceholderTemplateKeyDto): boolean {
    const parent = this.subsectionParentNode();
    return !!parent && this.sameNode(parent, node);
  }

  // Template helper: the heading levels the level selector should offer for
  // whichever section currently has the inline editor open.
  allowedSubsectionHeadingLevels(): number[] {
    const parent = this.subsectionParentNode();
    return parent ? this.getAllowedHeadingLevels(this.getHeadingLevel(parent)) : [];
  }

  // Template helper: gates the inline editor's "Add Subsection" button. The
  // paragraph label is deliberately excluded - it's optional. The heading is
  // a plain text input (like the sibling "Add Section After" dialog's
  // heading field), so a plain trim() check is enough - it's the paragraph
  // content below that's Quill HTML and needs hasMeaningfulQuillContent().
  isNewSubsectionValid(): boolean {
    const parent = this.subsectionParentNode();
    return (
      !!parent &&
      this.newSubsectionHeading().trim().length > 0 &&
      this.getAllowedHeadingLevels(this.getHeadingLevel(parent)).includes(this.newSubsectionHeadingLevel()) &&
      this.hasMeaningfulQuillContent(this.newSubsectionParagraphValue())
    );
  }

  // Builds the new custom subsection (and its one starter paragraph) from the
  // inline editor's fields and splices it in as the LAST child of
  // `subsectionParentNode()`, wherever that node lives in the tree - unlike
  // confirmAddSection() above, this establishes the relationship purely
  // through parent reference fields (parentClientId/parentPlaceholderTemplateKeyId),
  // never through DisplayOrder/insertAfter*, since it's nesting a child rather
  // than placing a sibling.
  confirmAddSubsection(): void {
    const parent = this.subsectionParentNode();
    if (!parent || !this.isNewSubsectionValid()) {
      return;
    }

    const headingLevel = this.newSubsectionHeadingLevel();
    const sectionClientId = this.generateClientId('custom-subsection');
    const paragraphClientId = this.generateClientId('custom-subsection-paragraph');

    const existingChildren = parent.children ?? [];
    const lastChildOrder = existingChildren.length
      ? Math.max(...existingChildren.map((child) => child.displayOrder))
      : 0;

    const paragraphNode: EditablePlaceholderTemplateKeyDto = {
      placeholderTemplateKeyId: 0,
      keyName: this.newSubsectionParagraphLabel().trim() || 'Paragraph',
      keyCode: null,
      placeholder: null,
      value: this.newSubsectionParagraphValue(),
      displayOrder: 1000,
      keyType: PlaceholderKeyType.PlaceholderKey,
      inputType: 0,
      isRequired: false,
      helpText: null,
      occurrenceCount: 1,
      children: [],
      isCustom: true,
      clientId: paragraphClientId,
      parentClientId: sectionClientId,
      parentPlaceholderTemplateKeyId: null,
      insertAfterClientId: null,
      insertAfterPlaceholderTemplateKeyId: null,
      customBlockType: 'Paragraph',
    };

    const sectionNode: EditablePlaceholderTemplateKeyDto = {
      placeholderTemplateKeyId: 0,
      keyName: this.newSubsectionHeading().trim(),
      keyCode: null,
      placeholder: null,
      value: null,
      displayOrder: lastChildOrder + 1000,
      // Only Heading/SubHeading exist as visual styles - headingLevel (below)
      // carries the real depth for every validation/default-level decision.
      keyType: headingLevel === 1 ? PlaceholderKeyType.Heading : PlaceholderKeyType.SubHeading,
      headingLevel,
      inputType: 0,
      isRequired: false,
      helpText: null,
      occurrenceCount: 1,
      children: [paragraphNode],
      isCustom: true,
      clientId: sectionClientId,
      parentClientId: parent.isCustom ? parent.clientId ?? null : null,
      parentPlaceholderTemplateKeyId: parent.isCustom ? null : parent.placeholderTemplateKeyId,
      insertAfterClientId: null,
      insertAfterPlaceholderTemplateKeyId: null,
      customBlockType: 'Section',
    };

    this.editableKeys.set(this.insertChildAsLast(this.editableKeys(), parent, sectionNode));

    this.closeSubsectionEditor();
    this.refreshTreeAndFormPreservingValues();
  }

  // Immutably rebuilds `nodes`, appending `newNode` as the last child of
  // whichever node (root list entry or nested descendant) matches
  // `parentNode` - used so a subsection always lands after every existing
  // child subsection under the same parent.
  private insertChildAsLast(
    nodes: EditablePlaceholderTemplateKeyDto[],
    parentNode: EditablePlaceholderTemplateKeyDto,
    newNode: EditablePlaceholderTemplateKeyDto,
  ): EditablePlaceholderTemplateKeyDto[] {
    return nodes.map((node) => {
      if (this.sameNode(node, parentNode)) {
        return { ...node, children: [...(node.children ?? []), newNode] };
      }
      if (node.children?.length) {
        return { ...node, children: this.insertChildAsLast(node.children, parentNode, newNode) };
      }
      return node;
    });
  }

  // Removes a custom section (and its paragraph children) from
  // `editableKeys()`, wherever it lives in the tree, then rebuilds the
  // tree/form so its now-gone controls disappear without disturbing anything
  // else the auditor has already filled in.
  deleteCustomSection(node: EditablePlaceholderTemplateKeyDto): void {
    const removeFrom = (list: EditablePlaceholderTemplateKeyDto[]): EditablePlaceholderTemplateKeyDto[] =>
      list
        .filter((item) => !this.sameNode(item, node))
        .map((item) => ({
          ...item,
          children: item.children?.length ? removeFrom(item.children) : item.children,
        }));

    this.editableKeys.set(removeFrom(this.editableKeys()));
    this.refreshTreeAndFormPreservingValues();
  }

  // Fractional-ordering insert: a new node slots exactly between the selected
  // node and whatever came right after it (by DisplayOrder), so it never has
  // to renumber any existing sibling. With nothing after the selected node,
  // it simply goes 1000 past it.
  private calculateDisplayOrderForInsert(
    siblings: EditablePlaceholderTemplateKeyDto[],
    afterNode: EditablePlaceholderTemplateKeyDto,
  ): number {
    const sorted = [...siblings].sort((a, b) => a.displayOrder - b.displayOrder);
    const index = sorted.findIndex((node) => this.sameNode(node, afterNode));

    if (index === -1) {
      return afterNode.displayOrder + 1000;
    }

    const nextSibling = sorted[index + 1];
    return nextSibling ? (afterNode.displayOrder + nextSibling.displayOrder) / 2 : afterNode.displayOrder + 1000;
  }

  // Rebuilds the tree and the reactive form from the current `editableKeys()`
  // - used after every insert/delete - while preserving whatever the auditor
  // has already typed into controls that still exist afterwards. buildForm()
  // always replaces `valuesForm` wholesale, so any in-progress edits have to
  // be captured beforehand and reapplied on top of the fresh controls.
  private refreshTreeAndFormPreservingValues(): void {
    const previousValues = { ...this.valuesForm.value } as Record<string, string>;

    this.buildForm(this.editableKeys());

    for (const [key, value] of Object.entries(previousValues)) {
      const control = this.valuesForm.get(key);
      if (control) {
        control.setValue(value, { emitEvent: false });
      }
    }

    this.recalculateProgress();
    this.setTreeFromEditableKeys();
  }

  // Walks `editableKeys()` for every custom section and flattens it (plus its
  // paragraph children's live form values) into the shape the backend expects
  // in `customSections`.
  private flattenCustomSections(): PlaceholderValuesSubmitPayload['customSections'] {
    const sections: PlaceholderValuesSubmitPayload['customSections'] = [];

    const walk = (nodes: EditablePlaceholderTemplateKeyDto[]): void => {
      for (const node of nodes) {
        if (node.isCustom && node.customBlockType === 'Section') {
          sections.push({
            clientId: node.clientId ?? '',
            heading: node.keyName ?? '',
            headingLevel: this.getHeadingLevel(node),
            displayOrder: node.displayOrder,
            parentPlaceholderTemplateKeyId: node.parentPlaceholderTemplateKeyId ?? null,
            parentClientId: node.parentClientId ?? null,
            insertAfterPlaceholderTemplateKeyId: node.insertAfterPlaceholderTemplateKeyId ?? null,
            insertAfterClientId: node.insertAfterClientId ?? null,
            paragraphs: (node.children ?? [])
              .filter((child) => child.isCustom && child.customBlockType === 'Paragraph')
              .map((child) => ({
                clientId: child.clientId ?? '',
                label: child.keyName ?? '',
                value: this.normalizeQuillHtml(this.getControl(child).value),
                displayOrder: child.displayOrder,
              })),
          });
        }

        if (node.children?.length) {
          walk(node.children);
        }
      }
    };

    walk(this.editableKeys());

    return sections;
  }

  // Client-side id generator for custom sections/paragraphs - never a real
  // database id, just something unique enough to key a FormControl and to let
  // the backend tell which of the `customSections`/`paragraphs` entries in a
  // resubmission is which.
  private generateClientId(prefix: string): string {
    const randomPart = typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : Math.random().toString(36).slice(2) + Date.now().toString(36);

    return `${prefix}-${randomPart}`;
  }

  goBack(): void {
    this.location.back();
  }

  // ── Review comments ────────────────────────────────────────────────

  // Same key the form control uses ("existing:<keyId>" / "custom:<clientId>")
  // - so every heading, placeholder, custom section and custom paragraph has
  // one stable comment target.
  commentTargetKey(node: EditablePlaceholderTemplateKeyDto): string {
    return this.getControlKey(node);
  }

  // Whether the "New comment" button is offered for this item (review mode only):
  //  - headings / sub-headings (template or custom): always
  //  - custom paragraphs: always, even when empty
  //  - template placeholders: only once a value has been entered
  canComment(node: EditablePlaceholderTemplateKeyDto): boolean {
    // Only the reviewer of the open, started attempt.
    if (!this.isReviewMode() || !this.reportData() || !this.reviewCanWrite()) {
      return false;
    }

    if (node.keyType !== PlaceholderKeyType.PlaceholderKey || node.isCustom) {
      return true;
    }

    return this.hasMeaningfulQuillContent(this.getControl(node).value);
  }

  // Drives the Word-like highlight on an item that has comments.
  hasReviewComments(node: EditablePlaceholderTemplateKeyDto): boolean {
    const report = this.reportData();
    return !!report && this.reviewComments.getFor(report.reportId, this.getControlKey(node)).length > 0;
  }

  // Comment margin is shown in review mode, or for any item that already has comments.
  showCommentMargin(node: EditablePlaceholderTemplateKeyDto): boolean {
    return !!this.reportData() && (this.isReviewMode() || this.hasReviewComments(node));
  }

  // Loads the review comments this auditor may see (the server decides: a
  // reviewer's saved-but-not-submitted comments only reach the reviewer;
  // everyone else sees an attempt's comments once it is submitted) and, in
  // review mode, opens the logged-in reviewer's attempt: Pending -> InProgress.
  private loadReviewState(reportId: number): void {
    this.reviewAccessError.set(null);

    this.reviewComments.load(reportId).subscribe({
      error: (err) => console.error('Failed to load review comments', err),
    });

    if (!this.isReviewMode()) {
      return;
    }

    this.reviewComments.start(reportId).subscribe({
      error: (err) => {
        // 403: not this level's reviewer · 409: not submitted for review · 401: not logged in.
        this.reviewAccessError.set(
          err?.status === 401
            ? 'Please log in as the reviewer to review this report.'
            : this.readError(err, 'This review could not be opened.'),
        );
      },
    });
  }

  // Reviewer Save: stores every comment so far; the review stays open and
  // saved comments stay editable until Submit. Not visible to the preparer yet.
  onReviewSave(): void {
    const report = this.reportData();
    if (!report || !this.reviewCanWrite() || this.reviewSaving()) {
      return;
    }

    this.reviewSaving.set(true);
    this.reviewComments.save(report.reportId).subscribe({
      next: (count) => {
        this.reviewSaving.set(false);
        this.messageService.add({
          severity: 'success',
          summary: 'Comments Saved',
          detail: `${count === 1 ? '1 comment' : `${count} comments`} saved. The preparer sees them after you submit.`,
        });
      },
      error: (err) => {
        this.reviewSaving.set(false);
        this.messageService.add({
          severity: 'error',
          summary: 'Save Failed',
          detail: this.readError(err, 'Failed to save the comments. Please try again.'),
        });
      },
    });
  }

  // Reviewer Submit: choose Approve / Reject first.
  openReviewSubmitDialog(): void {
    if (!this.reviewCanWrite()) {
      return;
    }

    // New comments or a reopened fix mean "send it back".
    this.reviewDecisionChoice.set(this.reviewCanApprove() ? null : ReviewDecision.Rejected);
    this.reviewOverallComment.set('');
    this.reviewSubmitDialogVisible.set(true);
  }

  // Reviewer Submit: saves the remaining comments and finishes the attempt.
  confirmReviewSubmit(): void {
    const report = this.reportData();
    const decision = this.reviewDecisionChoice();
    if (!report || decision === null || this.reviewSaving()) {
      return;
    }

    this.reviewSaving.set(true);
    this.reviewComments.submit(report.reportId, decision, this.reviewOverallComment()).subscribe({
      next: (result) => {
        this.reviewSaving.set(false);
        this.reviewSubmitDialogVisible.set(false);
        this.messageService.add({ severity: 'success', summary: 'Review Submitted', detail: this.describeReviewResult(result) });
        // Let the toast show, then go back to the review list.
        setTimeout(() => this.location.back(), 1500);
      },
      error: (err) => {
        this.reviewSaving.set(false);
        // e.g. "this attempt has comments - delete them to approve, or reject the report".
        this.messageService.add({
          severity: 'error',
          summary: 'Submit Failed',
          detail: this.readError(err, 'Failed to submit the review. Please try again.'),
        });
      },
    });
  }

  private describeReviewResult(result: ReviewSubmitResult): string {
    if (result.decision === ReviewDecision.Rejected) {
      return 'Rejected – sent back to the preparer with your comments.';
    }

    return result.nextReviewerName
      ? `Approved – sent to ${result.nextReviewerName} (Level ${result.currentReviewLevel}).`
      : 'Approved – the report is final.';
  }

  // Warns the user before they leave with unfilled placeholders. Proceeding
  // runs the exact same save flow as the Submit button.
  async onSave(): Promise<void> {
    if (this.isReadOnly()) {
      return;
    }

    const ok = await this.confirmSvc.confirm({
      title: 'Save Report',
      message: `You have entered ${this.filledPlaceholderCount()} out of ${this.totalPlaceholderCount()} placeholders. Do you want to proceed?`,
      action: 'warning',
      confirmLabel: 'Proceed',
      cancelLabel: 'Cancel',
    });

    if (!ok) {
      return;
    }

    this.submitAfterGeneration.set(false);
    this.submitReport();
  }

  // Unlike Save, Submit requires every placeholder to be filled in first.
  onSubmit(): void {
    // The <form> still exists in review mode / while locked (Enter in a field could submit it).
    if (this.isReadOnly()) {
      return;
    }

    console.log("filled", this.filledPlaceholderCount(), "total", this.totalPlaceholderCount());
    if (this.filledPlaceholderCount() < this.totalPlaceholderCount()) {
      this.messageService.add({
        severity: 'error',
        summary: 'Incomplete Report',
        detail: `Please fill in all placeholders before submitting (${this.filledPlaceholderCount()} / ${this.totalPlaceholderCount()} completed).`,
      });
      return;
    }

    // Save + generate first; the report is sent for review only after that
    // generation completes (see connectToEvents -> submitForReview).
    this.submitAfterGeneration.set(true);
    this.submitReport();
  }

  // POST /Audit/reports/{reportId}/submit - creates the Pending review for the
  // reviewer of the report's current level and locks the report (InReview).
  private submitForReview(): void {
    const report = this.reportData();
    if (!report || this.submittingForReview()) {
      return;
    }

    this.submitAfterGeneration.set(false);
    this.submittingForReview.set(true);

    this.http
      .post<SubmitReportApiResponse>(`${this.submitReviewApiUrl}/${report.reportId}/submit`, null)
      .subscribe({
        next: (response) => {
          this.submittingForReview.set(false);
          const data = response.data;
          if (!data) {
            this.messageService.add({ severity: 'error', summary: 'Submit Failed', detail: response.errorMessage ?? 'Unexpected response from server.' });
            return;
          }

          this.reportData.update((current) =>
            current ? { ...current, status: data.status, currentReviewLevel: data.currentReviewLevel } : current,
          );
          this.messageService.add({
            severity: 'success',
            summary: 'Submitted for Review',
            detail: `Submitted for review to ${data.reviewerName} (Level ${data.levelNumber}).`,
          });
        },
        error: (err) => {
          this.submittingForReview.set(false);
          // e.g. "no reviewers assigned", "2 review comment(s) are not addressed yet".
          this.messageService.add({
            severity: 'error',
            summary: 'Submit for Review Failed',
            detail: this.readError(err, 'Failed to submit the report for review. Please try again.'),
          });
        },
      });
  }

  // Builds the save payload from the current form values and posts it to
  // POST /Audit/addReportValues/{reportId}. The endpoint returns 202 Accepted
  // (report generation is enqueued as a background job) instead of the old
  // synchronous 200 - on acceptance this switches to the 'processing' phase
  // and starts listening to that job's SSE notifications. Shared by both the
  // Submit button (after the completeness check above) and Save (which skips
  // it - a partially-filled report is a valid save).
  private submitReport(): void {
    const template = this.templateData();
    const report = this.reportData();
    if (!template || !report || this.saving() || this.isReviewMode()) {
      return;
    }

    // Only "existing:<id>" controls are real backend placeholder keys -
    // "custom:<clientId>" controls are surfaced separately via customSections.
    const values: PlaceholderValuesSubmitPayload['values'] = [];
    for (const [controlKey, value] of Object.entries(this.valuesForm.value)) {
      if (!controlKey.startsWith('existing:')) {
        continue;
      }
      values.push({
        placeholderTemplateKeyId: Number(controlKey.slice('existing:'.length)),
        value: this.normalizeQuillHtml(value),
      });
    }

    const payload: PlaceholderValuesSubmitPayload = {
      placeHolderTemplateId: template.placeHolderTemplateId,
      values,
      customSections: this.flattenCustomSections(),
    };

    console.log("to be submitted payload", payload);

    this.saving.set(true);

    this.http
      .post(`${this.saveApiUrl}/${report.reportId}`, payload, { observe: 'response' })
      .subscribe({
        next: (response) => {
          this.saving.set(false);

          if (response.status === 202 && response.body) {
            const accepted = this.normalizeAccepted(response.body);
            this.accepted.set(accepted);
            this.phase.set('processing');
            this.connectToEvents(accepted.generateReportEventsPath);
          } else {
            this.messageService.add({
              severity: 'error',
              summary: 'Save Failed',
              detail: 'Unexpected response from server.',
            });
          }
        },
        error: (err) => {
          this.saving.set(false);
          // e.g. 409 when the report is under review / approved and locked.
          this.messageService.add({
            severity: 'error',
            summary: 'Save Failed',
            detail: this.readError(err, 'Failed to save report values. Please try again.'),
          });
        },
      });
  }

  onNotificationClick(notification: ReportGenerationNotification): void {
    if (notification.generationStatus === ReportGenerationStatus.Completed && notification.generatedFileName) {
      window.open(this.downloadUrl(notification.generatedFileName), '_blank', 'noopener');
    }
  }

  // Builds the absolute URL for a generated report - it is served as a plain
  // static file from wwwroot/generated-reports (no dedicated download
  // endpoint needed since UseStaticFiles() already exposes wwwroot).
  downloadUrl(fileName: string): string {
    const origin = new URL(environment.apiBaseUrl).origin;
    return `${origin}/generated-reports/${encodeURIComponent(fileName)}`;
  }

  // This page never receives report metadata (company/branch/lead auditor/
  // etc.) - only a template id and, once generation finishes, the generated
  // file name. Best-effort correlates the template id back to a known report
  // template (see add-audit-report.ts's `RPT-<id>` id convention) to backfill
  // company/branch/template info; falls back to generic placeholders when no
  // match exists so the generated report is always added and listed.
  private addGeneratedReportToList(generatedFileName: string): void {
    const templateId = this.templateData()?.placeHolderTemplateId;
    const chosenTemplate = templateId != null
      ? REPORT_TEMPLATES.find(t => t.id === `RPT-${templateId}`)
      : undefined;

    const report = templateId != null 
      ? AUDIT_REPORTS.find(r => r.template?.templateId === templateId)
      : undefined;

    const today = new Date().toISOString().slice(0, 10);
    // const record = upsertStaticAuditReport(
    //   chosenTemplate?.companyId ?? '',
    //   chosenTemplate?.divisionCode ?? '',
    //   chosenTemplate?.divisionCode ?? 'Unknown Branch',
    //   {
    //     reportTitle: report?.reportTitle ?? 'Generated Report',
    //     auditType: report?.auditType ?? 'internal',
    //     status: report?.status ?? 'draft',
    //     createdDate: report?.createdDate ?? today,
    //     updatedDate: today,
    //     leadAuditor: report?.leadAuditor ?? 'Current User',
    //     reportPeriod: report?.reportPeriod ?? 'monthly',
    //     publishedByName: report?.publishedByName ?? 'Current User',
    //     publishedByRole: report?.publishedByRole ?? 'Auditor',
    //     reviewerName: report?.reviewerName ?? 'Pending Assignment',
    //     reviewerRole: report?.reviewerRole ?? 'Pending Review',
    //     template: chosenTemplate
    //       ? {
    //           templateId: chosenTemplate.templateId,
    //           templateName: chosenTemplate.templateName,
    //           templateDescription: chosenTemplate.templateDescription,
    //           industryType: chosenTemplate.industryType,
    //           templateFileName: generatedFileName,
    //           submittedByName: chosenTemplate.submittedByName,
    //           submittedByRole: chosenTemplate.submittedByRole,
    //           status: chosenTemplate.status,
    //         }
    //       : {
    //           templateId: templateId ?? null,
    //           templateName: this.templateData()?.templateName ?? 'Generated Report',
    //           templateDescription: 'Generated from a placeholder template.',
    //           industryType: '',
    //           templateFileName: generatedFileName,
    //           submittedByName: 'Current User',
    //           submittedByRole: 'Auditor',
    //           status: 'active',
    //         },
    //   },
    // );

    // `upsertStaticAuditReport` only stamps the static-data shape
    // (AuditReportRecord) - the list itself renders AUDIT_REPORTS
    // (AuditReportEntry, adds id/periodZone), which is a snapshot built once
    // at module load, not a live view over the static data - so it needs
    // its own push to actually show the new report without a full reload.
    // AUDIT_REPORTS.unshift({
    //   ...record,
    //   id: generateReportId(record.divisionCode, record.createdDate),
    //   periodZone: derivePeriodZone(record.reportPeriod, record.createdDate),
    //   generatedFileUrl: this.downloadUrl(generatedFileName),
    //   isNewlyCreated: true,
    //   backendReportId: this.reportData()?.reportId,
    // });
  }

  private connectToEvents(path: string): void {
    const origin = new URL(environment.apiBaseUrl).origin;
    const cleanPath = path.replace(/^\/+/, '');
    const eventsUrl = `${origin}/${cleanPath}`;

    this.eventSource = new EventSource(eventsUrl);

    this.eventSource.onopen = () => {
      console.log(
        "SSE connected/reconnected",
        "readyState:",
        this.eventSource?.readyState
      );

      this.sseConnectionError.set(false);
    };

    this.eventSource.addEventListener('notifications', (event: MessageEvent) => {
      this.sseConnectionError.set(false);

      try {
        const raw = JSON.parse(event.data);
        const notification = this.normalizeNotification(raw);
        // Toast only the FIRST failure - later Failed notifications are just
        // more detail in the list below.
        if (notification.generationStatus === ReportGenerationStatus.Failed && !this.firstFailedNotification()) {
          this.messageService.add({
            severity: 'error',
            summary: 'Report Generation Failed',
            detail: 'Report generation failed. See the details below.',
          });
        }
        this.notifications.update((list) =>
          [...list, notification].sort(
            (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
          ),
        );
        console.log("full notification events", this.notifications());

        // The backend closes its side of the stream right after a terminal
        // notification (its per-job channel is single-use and gone by then) -
        // close our end too, deliberately, so the browser's EventSource does
        // not treat that server-initiated close as a dropped connection and
        // auto-reconnect to a channel that will never exist again.
        if (
          notification.generationStatus === ReportGenerationStatus.Completed
        ) {
          this.eventSource?.close();
          if (notification.generatedFileName) {
            this.addGeneratedReportToList(notification.generatedFileName);
          }
          this.messageService.add({
            severity: 'success',
            summary: 'Report Generated',
            detail: 'Report generated. Click it in the list to download.',
          });

          // Submit click: values are committed now - send it for review.
          if (this.submitAfterGeneration()) {
            this.submitForReview();
          }
        }
      } catch {
        // Malformed SSE payload - drop it silently rather than crashing the page.
      }
    });


    this.eventSource.onerror = (event) => {
      console.log("SSE connection error", event, "ready state", this.eventSource?.readyState);
      // EventSource keeps retrying and fires onerror on every attempt - toast
      // only when the connection first drops, not on each retry.
      if (!this.sseConnectionError()) {
        this.messageService.add({
          severity: 'warn',
          summary: 'Connection Lost',
          detail: 'Lost connection to report generation.',
        });
      }
      this.sseConnectionError.set(true);
    };

    this.eventSource.onopen = () => {
      console.log(
        "SSE connected/reconnected",
        "readyState:",
        this.eventSource?.readyState
      );

      this.sseConnectionError.set(false);
    };
  }

  private normalizeAccepted(raw: any): GenerateReportAcceptedViewModel {
    return {
      reportId: raw.reportId ?? raw.ReportId,
      templateId: raw.templateId ?? raw.TemplateId,
      generateReportEventsPath: raw.generateReportEventsPath ?? raw.GenerateReportEventsPath,
      message: raw.message ?? raw.Message,
    };
  }

  private normalizeNotification(raw: any): ReportGenerationNotification {
    return {
      templateId: raw.templateId ?? raw.TemplateId,
      message: raw.message ?? raw.Message,
      generationStatus: raw.generationStatus ?? raw.GenerationStatus,
      createdAt: raw.createdAt ?? raw.CreatedAt,
      generatedFileName: raw.generatedFileName ?? raw.GeneratedFileName ?? null,
    };
  }
}
