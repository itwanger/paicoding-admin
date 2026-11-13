import { useState } from "react";
import { Button, Drawer, Input, List, Modal, Radio, Select, Space, Tag } from "antd";

import { ArticleEdition } from "@/api/modules/articleEdition";

export interface EditionPublication {
	mode: "LEGACY" | "REVISE_EDITION" | "NEW_EDITION";
	editionCode: string;
	editionName: string;
	audienceTag: string;
	guideTip: string;
	changeNote: string;
	setAsDefault: boolean;
}
export const emptyPublication: EditionPublication = {
	mode: "LEGACY",
	editionCode: "v2",
	editionName: "",
	audienceTag: "",
	guideTip: "",
	changeNote: "",
	setAsDefault: true
};
export function EditionFields({
	value,
	onChange,
	versioned
}: {
	value: EditionPublication;
	onChange: (value: EditionPublication) => void;
	versioned: boolean;
}) {
	return (
		<Space direction="vertical" size={16} style={{ width: "100%", marginBottom: 24 }}>
			<Radio.Group value={value.mode} onChange={e => onChange({ ...value, mode: e.target.value })}>
				<Radio value={versioned ? "REVISE_EDITION" : "LEGACY"}>更新当前版本</Radio>
				<Radio value="NEW_EDITION">发布新版本</Radio>
			</Radio.Group>
			{(versioned || value.mode === "NEW_EDITION") && (
				<Input
					aria-label="版本名称"
					addonBefore="版本名称"
					placeholder="例如：2026 版"
					value={value.editionName}
					maxLength={80}
					onChange={e => onChange({ ...value, editionName: e.target.value })}
				/>
			)}
		</Space>
	);
}
export function EditionToolbar({
	editions,
	selected,
	current,
	busy,
	onSelect,
	onDraft,
	onDefault,
	onWithdraw
}: {
	editions: ArticleEdition[];
	selected?: string;
	current?: string;
	busy: boolean;
	onSelect: (id: string) => void;
	onDraft: () => void;
	onDefault: (id: string) => Promise<void>;
	onWithdraw: (id: string, fallback?: string) => Promise<void>;
}) {
	const [open, setOpen] = useState(false);
	if (!editions.length) return null;
	return (
		<div style={{ margin: "0 24px 16px" }}>
			<Space wrap>
				<Select
					aria-label="正在编辑的版本"
					style={{ width: 260 }}
					value={selected}
					disabled={busy}
					options={editions.map(e => ({
						value: e.id,
						label: `${e.editionCode} · ${e.editionName}${e.id === current ? "（当前版）" : ""}${
							e.draftDetailId ? " · 草稿" : ""
						}${e.state === 2 ? " · 已撤回" : ""}`
					}))}
					onChange={onSelect}
				/>
				<Button loading={busy} onClick={onDraft}>
					保存草稿
				</Button>
				<Button onClick={() => setOpen(true)}>版本管理</Button>
			</Space>
			<Drawer title="版本管理" width={440} open={open} onClose={() => setOpen(false)}>
				<List
					dataSource={editions}
					renderItem={e => (
						<List.Item>
							<Space direction="vertical" size={8} style={{ width: "100%" }}>
								<Space wrap>
									<span>
										{e.editionCode} · {e.editionName}
									</span>
									{(e.id === current || e.state !== 1) && (
										<Tag color={e.id === current ? "blue" : "default"}>
											{e.id === current ? "当前版" : e.state === 2 ? "已撤回" : "草稿"}
										</Tag>
									)}
								</Space>
								<Space>
									<Button
										size="small"
										disabled={busy}
										onClick={() => {
											setOpen(false);
											onSelect(e.id);
										}}
									>
										编辑
									</Button>
									{e.state === 1 && e.id !== current && (
										<Button size="small" disabled={busy} onClick={() => onDefault(e.id)}>
											设为当前版
										</Button>
									)}
									{e.state === 1 && (
										<Button
											size="small"
											danger
											disabled={busy}
											onClick={() => {
												let replacement: string | undefined;
												Modal.confirm({
													title: `撤回 ${e.editionName}？`,
													content:
														e.id === current ? (
															<Select
																style={{ width: "100%" }}
																placeholder="选择替代的当前版"
																options={editions
																	.filter(x => x.state === 1 && x.id !== e.id)
																	.map(x => ({ value: x.id, label: x.editionName }))}
																onChange={id => {
																	replacement = id;
																}}
															/>
														) : undefined,
													onOk: () => {
														if (e.id === current && !replacement) return Promise.reject(new Error("请选择当前版"));
														return onWithdraw(e.id, replacement);
													}
												});
											}}
										>
											撤回
										</Button>
									)}
								</Space>
							</Space>
						</List.Item>
					)}
				/>
			</Drawer>
		</div>
	);
}
