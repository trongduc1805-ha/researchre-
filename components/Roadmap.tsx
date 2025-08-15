import React, { useMemo } from 'react';
import type { ProjectDocument, ProjectDataSet } from '../types';
import { downloadFile } from '../constants';
import { getFileExtension } from '../utils';

interface Node {
  id: string;
  type: 'document' | 'data' | 'analysis';
  label: string;
  x: number;
  y: number;
  originalId: number;
  icon: 'file-text' | 'database' | 'bar-chart-2';
  color: 'cyan' | 'emerald' | 'indigo';
}

interface Edge {
  id: string;
  sourceId: string;
  targetId: string;
  type: 'data_flow' | 'model_ref';
}

const Icon: React.FC<{ name: string; className?: string }> = ({ name, className = "h-5 w-5" }) => {
    const iconPaths: Record<string, JSX.Element> = {
        'file-text': <><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></>,
        'database': <><ellipse cx="12" cy="5" rx="9" ry="3"></ellipse><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"></path><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"></path></>,
        'bar-chart-2': <><line x1="18" y1="20" x2="18" y2="10"></line><line x1="12" y1="20" x2="12" y2="4"></line><line x1="6" y1="20" x2="6" y2="14"></line></>,
        'download': <><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></>,
    };
    return <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>{iconPaths[name]}</svg>;
};

const COLUMN_WIDTH = 280;
const COLUMN_GAP = 180;
const NODE_HEIGHT = 70;
const NODE_V_GAP = 40;

interface RoadmapProps {
  documents: ProjectDocument[];
  dataSets: ProjectDataSet[];
  analysisResults: ProjectDocument[];
  onViewDocument: (doc: ProjectDocument) => void;
}

const Roadmap: React.FC<RoadmapProps> = ({ documents, dataSets, analysisResults, onViewDocument }) => {
    
    const layout = useMemo(() => {
        const docNodes: Node[] = documents.map((doc, i) => ({
            id: `doc-${doc.id}`, type: 'document', 
            label: `${doc.refId ? `${doc.refId}: ` : ''}${doc.name}`, 
            originalId: doc.id,
            x: 0, y: i * (NODE_HEIGHT + NODE_V_GAP), icon: 'file-text', color: 'cyan'
        }));

        const dataNodes: Node[] = dataSets.map((ds, i) => ({
            id: `data-${ds.id}`, type: 'data', 
            label: `${ds.refId ? `${ds.refId}: ` : ''}${ds.name}`, 
            originalId: ds.id,
            x: COLUMN_WIDTH + COLUMN_GAP, y: i * (NODE_HEIGHT + NODE_V_GAP), icon: 'database', color: 'emerald'
        }));

        const analysisNodes: Node[] = analysisResults.map((ar, i) => ({
            id: `analysis-${ar.id}`, type: 'analysis', 
            label: `${ar.refId ? `${ar.refId}: ` : ''}${ar.name}`, 
            originalId: ar.id,
            x: 2 * (COLUMN_WIDTH + COLUMN_GAP), y: i * (NODE_HEIGHT + NODE_V_GAP), icon: 'bar-chart-2', color: 'indigo'
        }));
        
        const nodes = [...docNodes, ...dataNodes, ...analysisNodes];
        const edges: Edge[] = [];

        analysisResults.forEach(ar => {
            ar.sourceDataSetIds?.forEach(dsId => {
                edges.push({ id: `e_ds${dsId}_ar${ar.id}`, sourceId: `data-${dsId}`, targetId: `analysis-${ar.id}`, type: 'data_flow' });
            });
            ar.modelDocumentIds?.forEach(docId => {
                edges.push({ id: `e_m${docId}_ar${ar.id}`, sourceId: `doc-${docId}`, targetId: `analysis-${ar.id}`, type: 'model_ref' });
            });
        });
        
        const maxDocY = (documents.length - 1) * (NODE_HEIGHT + NODE_V_GAP);
        const maxDataY = (dataSets.length - 1) * (NODE_HEIGHT + NODE_V_GAP);
        const maxAnalysisY = (analysisResults.length - 1) * (NODE_HEIGHT + NODE_V_GAP);
        
        const height = Math.max(maxDocY, maxDataY, maxAnalysisY, 200) + NODE_HEIGHT + 100;
        const width = 2 * (COLUMN_WIDTH + COLUMN_GAP) + COLUMN_WIDTH;

        return { nodes, edges, width, height };
    }, [documents, dataSets, analysisResults]);

    if (layout.nodes.length === 0) {
        return (
             <div className="text-center p-12 text-gray-400 glass-pane rounded-lg border-2 border-dashed border-[var(--glass-border)]">
                <svg className="mx-auto h-12 w-12 text-gray-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                <p className="mt-4 font-semibold">Chưa có dữ liệu để hiển thị lộ trình</p>
                <p className="text-sm mt-1">Hãy thêm tài liệu, bộ dữ liệu và kết quả phân tích để xem mối liên kết giữa chúng.</p>
            </div>
        );
    }
    
    const { nodes, edges, width, height } = layout;
    const getNodeById = (id: string) => nodes.find(n => n.id === id);

    return (
        <div className="w-full overflow-auto custom-scrollbar glass-pane rounded-lg p-4">
            <div className="relative" style={{ width, height }}>
                <svg width={width} height={height} className="absolute top-0 left-0">
                    <defs>
                        <linearGradient id="grad-data" x1="0%" y1="0%" x2="100%" y2="0%">
                            <stop offset="0%" style={{stopColor: 'var(--accent-cyan)', stopOpacity: 0.8}} />
                            <stop offset="100%" style={{stopColor: 'var(--accent-indigo)', stopOpacity: 0.3}} />
                        </linearGradient>
                         <linearGradient id="grad-model" x1="0%" y1="0%" x2="100%" y2="0%">
                            <stop offset="0%" style={{stopColor: 'var(--accent-indigo)', stopOpacity: 0.8}} />
                            <stop offset="100%" style={{stopColor: 'var(--accent-cyan)', stopOpacity: 0.3}} />
                        </linearGradient>
                        <marker id="arrow-data" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                            <path d="M 0 0 L 10 5 L 0 10 z" fill="url(#grad-data)" />
                        </marker>
                         <marker id="arrow-model" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                            <path d="M 0 0 L 10 5 L 0 10 z" fill="url(#grad-model)" />
                        </marker>
                        <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(137, 173, 255, 0.08)" strokeWidth="1"/>
                        </pattern>
                    </defs>
                    <rect width="100%" height="100%" fill="url(#grid)" />
                    {edges.map(edge => {
                        const sourceNode = getNodeById(edge.sourceId);
                        const targetNode = getNodeById(edge.targetId);
                        if (!sourceNode || !targetNode) return null;
                        
                        const startX = sourceNode.x + COLUMN_WIDTH;
                        const startY = sourceNode.y + NODE_HEIGHT / 2;
                        const endX = targetNode.x - 10; // offset for arrowhead
                        const endY = targetNode.y + NODE_HEIGHT / 2;

                        const controlX1 = startX + COLUMN_GAP * 0.6;
                        const controlY1 = startY;
                        const controlX2 = endX - COLUMN_GAP * 0.6;
                        const controlY2 = endY;

                        const isModelRef = edge.type === 'model_ref';
                        
                        return (
                            <path
                                key={edge.id}
                                d={`M ${startX} ${startY} C ${controlX1} ${controlY1}, ${controlX2} ${controlY2}, ${endX} ${endY}`}
                                stroke={isModelRef ? 'url(#grad-model)' : 'url(#grad-data)'}
                                strokeWidth="2.5"
                                fill="none"
                                strokeDasharray={isModelRef ? "6, 6" : "none"}
                                markerEnd={isModelRef ? 'url(#arrow-model)' : 'url(#arrow-data)'}
                                style={{ transition: 'opacity 0.3s ease' }}
                            />
                        );
                    })}
                </svg>

                <div className="absolute top-0 left-0 text-center font-bold text-gray-300 tracking-wider" style={{width: COLUMN_WIDTH}}>{'Tài Liệu (Mô Hình)'}</div>
                <div className="absolute top-0 text-center font-bold text-gray-300 tracking-wider" style={{left: COLUMN_WIDTH + COLUMN_GAP, width: COLUMN_WIDTH}}>{'Dữ Liệu'}</div>
                <div className="absolute top-0 text-center font-bold text-gray-300 tracking-wider" style={{left: 2 * (COLUMN_WIDTH + COLUMN_GAP), width: COLUMN_WIDTH}}>{'Kết Quả Phân Tích'}</div>
             
                {nodes.map((node, index) => {
                    let originalObject: ProjectDocument | ProjectDataSet | undefined;
                    if (node.type === 'document') {
                        originalObject = documents.find(d => d.id === node.originalId);
                    } else if (node.type === 'data') {
                        originalObject = dataSets.find(d => d.id === node.originalId);
                    } else { // analysis
                        originalObject = analysisResults.find(d => d.id === node.originalId);
                    }

                    if (!originalObject) return null;

                    const handleView = () => {
                        if (node.type === 'data') {
                            const dataSet = originalObject as ProjectDataSet;
                            const docEquivalent: ProjectDocument = {
                                id: dataSet.id,
                                refId: dataSet.refId,
                                name: dataSet.name,
                                type: getFileExtension(dataSet.name),
                                uploadDate: dataSet.creationDate,
                                size: `${dataSet.recordCount.toLocaleString('vi-VN')} bản ghi`,
                                fileUrl: dataSet.fileUrl,
                                downloadUrl: dataSet.downloadUrl,
                                author: dataSet.author,
                                notes: dataSet.notes,
                                source: dataSet.source,
                            };
                            onViewDocument(docEquivalent);
                        } else {
                            onViewDocument(originalObject as ProjectDocument);
                        }
                    };

                    const handleDownload = (e: React.MouseEvent) => {
                        e.stopPropagation();
                        downloadFile(originalObject as ProjectDocument | ProjectDataSet);
                    };

                    return (
                        <div
                            key={node.id}
                            className={`group absolute p-3 rounded-lg border flex items-center gap-3 interactive-glass-pane bg-gray-900/50 border-${node.color}-500/30 cursor-pointer`}
                            style={{
                                left: node.x,
                                top: node.y + 40,
                                width: COLUMN_WIDTH,
                                height: NODE_HEIGHT,
                                animation: 'fadeInUp 0.5s ease-out forwards',
                                animationDelay: `${index * 50}ms`,
                                opacity: 0,
                            }}
                            onClick={handleView}
                        >
                            <style>{`
                                @keyframes fadeInUp {
                                    from { opacity: 0; transform: translateY(20px); }
                                    to { opacity: 1; transform: translateY(0); }
                                }
                            `}</style>
                            <div className={`p-2 rounded-md bg-gray-900/50 border border-${node.color}-500/20`}>
                                <Icon name={node.icon} className={`h-6 w-6 text-${node.color}-400`} />
                            </div>
                            <p className="font-semibold text-sm text-gray-200 truncate flex-1" title={node.label}>
                                {node.label}
                            </p>
                             <button
                                onClick={handleDownload}
                                className="p-1.5 rounded-full text-gray-400 bg-gray-900/50 hover:bg-gray-700/80 hover:text-white transition-all opacity-0 group-hover:opacity-100 focus:opacity-100"
                                title={`Tải xuống ${node.label}`}
                            >
                                <Icon name="download" className="h-4 w-4" />
                            </button>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default Roadmap;