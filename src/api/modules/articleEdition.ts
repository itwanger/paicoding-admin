import http from "@/api";
import { PORT1 } from "@/api/config/servicePort";

export interface ArticleEdition {
	id: string;
	editionNo: number;
	editionCode: string;
	editionName: string;
	audienceTag: string;
	guideTip: string;
	changeNote: string;
	publishedDetailId: string | null;
	draftDetailId: string | null;
	draftStatus: number;
	state: number;
	lastPublishedAt?: string;
}
export const listArticleEditions = (articleId: string | number) =>
	http.get<ArticleEdition[]>(`${PORT1}/article/edition/list`, { articleId });
export const getArticleEdition = (articleId: string | number, editionId: string) =>
	http.get<any>(`${PORT1}/article/edition/detail`, { articleId, editionId });
export const saveArticleEdition = (data: object) => http.post<ArticleEdition>(`${PORT1}/article/edition/save`, data);
export const defaultArticleEdition = (articleId: string | number, editionId: string) =>
	http.post(`${PORT1}/article/edition/default`, { articleId, editionId });
export const withdrawArticleEdition = (articleId: string | number, editionId: string, fallbackEditionId?: string) =>
	http.post(`${PORT1}/article/edition/withdraw`, { articleId, editionId, fallbackEditionId });
