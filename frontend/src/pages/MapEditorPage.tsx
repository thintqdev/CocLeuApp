import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, Button, Modal, Form, Input, InputNumber, Select, message, Space, Tag, Row, Col } from 'antd';
import { ArrowLeftOutlined, PlusOutlined, DeleteOutlined } from '@ant-design/icons';
import { floorAPI, stallAPI, poiAPI } from '../services/api';
import type { Floor, Stall, POI } from '../services/api';
import { findPath, getPathInstructions } from '../utils/pathfinding';
import type { Point, PathInstruction, PathAlgorithm } from '../utils/pathfinding';

const GRID_SIZE = 12; // Adjusted for better density
const STALL_COLORS = {
  AVAILABLE: '#e6f7ff',
  OCCUPIED: '#1890ff',
  MAINTENANCE: '#ffa39e',
};
const POI_COLORS: Record<POI['type'], string> = {
  ENTRANCE: '#52c41a',
  EXIT: '#f5222d',
  WC: '#722ed1',
  STAIRS: '#fa8c16',
  FOOD_COURT: '#eb2f96',
  ATM: '#13c2c2',
  INFO: '#2f54eb',
  PARKING: '#faad14',
  OTHER: '#8c8c8c',
};

function MapEditorPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [floor, setFloor] = useState<Floor | null>(null);
  const [stalls, setStalls] = useState<Stall[]>([]);
  const [pois, setPOIs] = useState<POI[]>([]);
  const [selectedStall, setSelectedStall] = useState<Stall | null>(null);
  const [selectedPOI, setSelectedPOI] = useState<POI | null>(null);
  const [hoveredStall, setHoveredStall] = useState<Stall | null>(null);
  const [hoveredPOI, setHoveredPOI] = useState<POI | null>(null);
  const [isDragging, setIsDragging] = useState<'stall' | 'poi' | 'map' | null>(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });

  // Pan and Zoom state
  const [scale, setScale] = useState(1);
  const [pan, setPan] = useState({ x: 20, y: 20 });
  const [initialPinchDist, setInitialPinchDist] = useState<number | null>(null);

  // Pathfinding state
  const [selectionMode, setSelectionMode] = useState<'SELECT' | 'START' | 'END'>('SELECT');
  const [startPoint, setStartPoint] = useState<Point | null>(null);
  const [endPoint, setEndPoint] = useState<Point | null>(null);
  const [path, setPath] = useState<Point[]>([]);
  const [instructions, setInstructions] = useState<PathInstruction[]>([]);
  const [algorithm, setAlgorithm] = useState<PathAlgorithm>('A_STAR');

  const [stallModalVisible, setStallModalVisible] = useState(false);
  const [poiModalVisible, setPOIModalVisible] = useState(false);
  const [stallForm] = Form.useForm();
  const [poiForm] = Form.useForm();

  useEffect(() => {
    if (id) {
      fetchData();
    }
  }, [id]);

  useEffect(() => {
    if (floor && canvasRef.current) {
      drawCanvas();
    }
  }, [floor, stalls, pois, hoveredStall, startPoint, endPoint, path, scale, pan]);

  useEffect(() => {
    if (floor && canvasRef.current) {
        // Fit to screen initial
        const containerWidth = canvasRef.current.parentElement?.clientWidth || 800;
        const containerHeight = canvasRef.current.parentElement?.clientHeight || 600;
        const floorW = floor.width * GRID_SIZE;
        const floorH = floor.height * GRID_SIZE;
        
        const scaleW = (containerWidth - 60) / floorW;
        const scaleH = (containerHeight - 60) / floorH;
        const newScale = Math.min(scaleW, scaleH, 1.5);
        
        setScale(newScale);
        setPan({
            x: (containerWidth - floorW * newScale) / 2,
            y: (containerHeight - floorH * newScale) / 2
        });
    }
  }, [floor]);

  const fetchData = async () => {
    try {
      const floorResponse = await floorAPI.getById(parseInt(id!));
      setFloor(floorResponse.data);
      
      const stallsResponse = await stallAPI.getAll(parseInt(id!));
      setStalls(stallsResponse.data);
      
      const poisResponse = await poiAPI.getAll(parseInt(id!));
      setPOIs(poisResponse.data);
    } catch (error) {
      message.error('Failed to load floor data');
      console.error(error);
    }
  };

  const isObstacle = (x: number, y: number) => {
    // Check stalls
    const inStall = stalls.some(s => 
      x >= s.x && x < s.x + s.width && y >= s.y && y < s.y + s.height
    );
    if (inStall) return true;

    // Check POIs
    const inPOI = pois.some(p => 
      x >= p.x && x < p.x + p.width && y >= p.y && y < p.y + p.height
    );
    if (inPOI) return true;

    return false;
  };

  const calculateShortestPath = () => {
    if (!startPoint || !endPoint || !floor) return;
    
    const startTime = performance.now();
    const result = findPath(
      startPoint,
      endPoint,
      floor.width,
      floor.height,
      isObstacle,
      algorithm
    );
    const endTime = performance.now();
    
    if (result.length === 0) {
      message.warning('No path found! Obstacles may be blocking the way.');
      setInstructions([]);
    } else {
      console.log(`Path calculated in ${endTime - startTime}ms`);
      const inst = getPathInstructions(result);
      setInstructions(inst);
    }
    setPath(result);
  };

  useEffect(() => {
    if (startPoint && endPoint) {
      calculateShortestPath();
    } else {
      setPath([]);
      setInstructions([]);
    }
  }, [startPoint, endPoint, stalls, pois, algorithm]);

  const drawCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas || !floor) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Apply Pan and Zoom
    ctx.setTransform(scale, 0, 0, scale, pan.x, pan.y);

    // Draw grid
    ctx.strokeStyle = '#f0f0f0';
    ctx.lineWidth = 0.5;
    for (let i = 0; i <= floor.width; i++) {
        ctx.beginPath();
        ctx.moveTo(i * GRID_SIZE, 0);
        ctx.lineTo(i * GRID_SIZE, floor.height * GRID_SIZE);
        ctx.stroke();
    }
    for (let i = 0; i <= floor.height; i++) {
        ctx.beginPath();
        ctx.moveTo(0, i * GRID_SIZE);
        ctx.lineTo(floor.width * GRID_SIZE, i * GRID_SIZE);
        ctx.stroke();
    }

    // Draw stalls with gradients
    stalls.forEach((stall) => {
      const isSelected = selectedStall?.id === stall.id;
      const isHovered = hoveredStall?.id === stall.id;
      
      const x = stall.x * GRID_SIZE;
      const y = stall.y * GRID_SIZE;
      const w = stall.width * GRID_SIZE;
      const h = stall.height * GRID_SIZE;

      // Drop shadow for selected
      if (isSelected) {
        ctx.shadowBlur = 10;
        ctx.shadowColor = 'rgba(24, 144, 255, 0.5)';
      }

      // Base color
      const baseColor = STALL_COLORS[stall.status as keyof typeof STALL_COLORS] || STALL_COLORS.AVAILABLE;
      
      // Gradient
      const grad = ctx.createLinearGradient(x, y, x + w, y + h);
      grad.addColorStop(0, baseColor);
      grad.addColorStop(1, isHovered ? '#bae7ff' : '#ffffff');
      
      ctx.fillStyle = grad;
      ctx.fillRect(x, y, w, h);
      
      // Border
      ctx.strokeStyle = isSelected ? '#1890ff' : '#d9d9d9';
      ctx.lineWidth = isSelected ? 2 : 1;
      ctx.strokeRect(x, y, w, h);
      
      ctx.shadowBlur = 0; // Reset shadow

      // Label
      ctx.fillStyle = '#000';
      ctx.font = 'bold 9px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      if (w > 20 && h > 15) {
        ctx.fillText(stall.code, x + w / 2, y + h / 2);
      }
    });

    // Draw POIs
    pois.forEach((poi) => {
      const isHovered = hoveredPOI?.id === poi.id;
      const isSelected = selectedPOI?.id === poi.id;
      const x = poi.x * GRID_SIZE;
      const y = poi.y * GRID_SIZE;
      const w = poi.width * GRID_SIZE;
      const h = poi.height * GRID_SIZE;

      ctx.fillStyle = POI_COLORS[poi.type];
      ctx.globalAlpha = isHovered ? 0.7 : 0.9;
      
      // Rounded rectangles or special shapes for POIs
      const radius = 4;
      ctx.beginPath();
      ctx.moveTo(x + radius, y);
      ctx.arcTo(x + w, y, x + w, y + h, radius);
      ctx.arcTo(x + w, y + h, x, y + h, radius);
      ctx.arcTo(x, y + h, x, y, radius);
      ctx.arcTo(x, y, x + w, y, radius);
      ctx.closePath();
      ctx.fill();
      
      ctx.globalAlpha = 1.0;
      ctx.strokeStyle = isSelected ? '#fff' : 'rgba(255,255,255,0.5)';
      ctx.lineWidth = isSelected ? 2 : 1;
      ctx.stroke();

      // POI Icon/Text
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 10px Inter, sans-serif';
      ctx.textAlign = 'center';
      if (w > 20) {
        ctx.fillText(poi.name.substring(0, 10), x + w / 2, y + h / 2 + 3);
      }
    });

    // Draw Path
    if (path.length > 1) {
      ctx.setLineDash([]);
      ctx.strokeStyle = '#ff4d4f';
      ctx.lineWidth = 3;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(path[0].x * GRID_SIZE + GRID_SIZE / 2, path[0].y * GRID_SIZE + GRID_SIZE / 2);
      for (let i = 1; i < path.length; i++) {
        ctx.lineTo(path[i].x * GRID_SIZE + GRID_SIZE / 2, path[i].y * GRID_SIZE + GRID_SIZE / 2);
      }
      ctx.stroke();
    }

    // Draw Start Point
    if (startPoint) {
      ctx.fillStyle = '#52c41a';
      ctx.beginPath();
      ctx.arc(startPoint.x * GRID_SIZE + GRID_SIZE / 2, startPoint.y * GRID_SIZE + GRID_SIZE / 2, 6, 0, 2 * Math.PI);
      ctx.fill();
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#000';
      ctx.font = 'bold 10px Arial';
      ctx.fillText('S', startPoint.x * GRID_SIZE + GRID_SIZE / 2, startPoint.y * GRID_SIZE + GRID_SIZE / 2 + 15);
    }

    // Draw End Point
    if (endPoint) {
      ctx.fillStyle = '#f5222d';
      ctx.beginPath();
      ctx.arc(endPoint.x * GRID_SIZE + GRID_SIZE / 2, endPoint.y * GRID_SIZE + GRID_SIZE / 2, 6, 0, 2 * Math.PI);
      ctx.fill();
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#000';
      ctx.font = 'bold 10px Arial';
      ctx.fillText('E', endPoint.x * GRID_SIZE + GRID_SIZE / 2, endPoint.y * GRID_SIZE + GRID_SIZE / 2 + 15);
    }
  };

  const getCanvasCoords = (e: any) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };

    const rect = canvas.getBoundingClientRect();
    let clientX, clientY;

    if ('touches' in e) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = (e as React.MouseEvent).clientX;
      clientY = (e as React.MouseEvent).clientY;
    }

    // Convert screen to canvas world coordinates
    const x = (clientX - rect.left - pan.x) / (GRID_SIZE * scale);
    const y = (clientY - rect.top - pan.y) / (GRID_SIZE * scale);
    return { x: Math.floor(x), y: Math.floor(y) };
  };

  const handleCanvasMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const coords = getCanvasCoords(e);
    const { x, y } = coords;

    if (e.button === 1 || e.shiftKey) { // Middle click or shift+click to pan
      setIsDragging('map');
      setDragOffset({ x: e.clientX - pan.x, y: e.clientY - pan.y });
      return;
    }

    if (selectionMode === 'START') {
      if (isObstacle(x, y)) {
        message.error('Cannot set start point inside an obstacle');
        return;
      }
      setStartPoint({ x, y });
      setSelectionMode('SELECT');
      return;
    }

    if (selectionMode === 'END') {
      if (isObstacle(x, y)) {
        message.error('Cannot set end point inside an obstacle');
        return;
      }
      setEndPoint({ x, y });
      setSelectionMode('SELECT');
      return;
    }

    const clickedPOI = pois.find(
      (p) => x >= p.x && x < p.x + p.width && y >= p.y && y < p.y + p.height
    );

    if (clickedPOI) {
      setSelectedPOI(clickedPOI);
      setSelectedStall(null);
      setIsDragging('poi');
      setDragOffset({
        x: x - clickedPOI.x,
        y: y - clickedPOI.y,
      });
      return;
    }

    const clickedStall = stalls.find(
      (s) => x >= s.x && x < s.x + s.width && y >= s.y && y < s.y + s.height
    );

    if (clickedStall) {
      setSelectedStall(clickedStall);
      setSelectedPOI(null);
      setIsDragging('stall');
      setDragOffset({
        x: x - clickedStall.x,
        y: y - clickedStall.y,
      });
    } else {
      setSelectedStall(null);
      setSelectedPOI(null);
    }
  };

  const handleCanvasMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (isDragging === 'map') {
      setPan({ x: e.clientX - dragOffset.x, y: e.clientY - dragOffset.y });
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas || !floor) return;

    const coords = getCanvasCoords(e);
    const { x, y } = coords;

    // Update hover state
    const hoveredPOI = pois.find(
      (p) => x >= p.x && x < p.x + p.width && y >= p.y && y < p.y + p.height
    );
    setHoveredPOI(hoveredPOI || null);

    const hoveredStall = stalls.find(
      (s) => x >= s.x && x < s.x + s.width && y >= s.y && y < s.y + s.height
    );
    setHoveredStall(hoveredStall || null);

    // Handle dragging
    if (isDragging === 'stall' && selectedStall) {
      const newX = Math.max(0, Math.min(x - dragOffset.x, floor.width - selectedStall.width));
      const newY = Math.max(0, Math.min(y - dragOffset.y, floor.height - selectedStall.height));

      setStalls((prev) =>
        prev.map((s) =>
          s.id === selectedStall.id ? { ...s, x: newX, y: newY } : s
        )
      );
      setSelectedStall({ ...selectedStall, x: newX, y: newY });
    } else if (isDragging === 'poi' && selectedPOI) {
      const newX = Math.max(0, Math.min(x - dragOffset.x, floor.width - selectedPOI.width));
      const newY = Math.max(0, Math.min(y - dragOffset.y, floor.height - selectedPOI.height));

      setPOIs((prev) =>
        prev.map((p) =>
          p.id === selectedPOI.id ? { ...p, x: newX, y: newY } : p
        )
      );
      setSelectedPOI({ ...selectedPOI, x: newX, y: newY });
    }
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLCanvasElement>) => {
    if (e.touches.length === 1) {
      const coords = getCanvasCoords(e);
      const { x, y } = coords;

      // Logic for selecting start/end points or items
      if (selectionMode === 'START') {
        if (!isObstacle(x, y)) {
          setStartPoint({ x, y });
          setSelectionMode('SELECT');
        }
        return;
      }
      if (selectionMode === 'END') {
        if (!isObstacle(x, y)) {
          setEndPoint({ x, y });
          setSelectionMode('SELECT');
        }
        return;
      }

      const clickedPOI = pois.find(p => x >= p.x && x < p.x + p.width && y >= p.y && y < p.y + p.height);
      if (clickedPOI) {
        setSelectedPOI(clickedPOI);
        setSelectedStall(null);
        setIsDragging('poi');
        setDragOffset({ x: x - clickedPOI.x, y: y - clickedPOI.y });
        return;
      }

      const clickedStall = stalls.find(s => x >= s.x && x < s.x + s.width && y >= s.y && y < s.y + s.height);
      if (clickedStall) {
        setSelectedStall(clickedStall);
        setSelectedPOI(null);
        setIsDragging('stall');
        setDragOffset({ x: x - clickedStall.x, y: y - clickedStall.y });
        return;
      }

      // If nothing clicked, start map pan
      setIsDragging('map');
      setDragOffset({ x: e.touches[0].clientX - pan.x, y: e.touches[0].clientY - pan.y });
    } else if (e.touches.length === 2) {
      // Pinch to zoom start
      const dist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      setInitialPinchDist(dist);
    }
  };

  const handleTouchMove = (e: TouchEvent) => {
    e.preventDefault(); // Prevent scrolling while interacting with map

    if (e.touches.length === 1) {
      if (isDragging === 'map') {
        setPan({ x: e.touches[0].clientX - dragOffset.x, y: e.touches[0].clientY - dragOffset.y });
      } else {
        // reuse mouse move logic
        const coords = getCanvasCoords(e);
        const { x, y } = coords;

        if (isDragging === 'stall' && selectedStall && floor) {
          const newX = Math.max(0, Math.min(x - dragOffset.x, floor.width - selectedStall.width));
          const newY = Math.max(0, Math.min(y - dragOffset.y, floor.height - selectedStall.height));
          setStalls(prev => prev.map(s => s.id === selectedStall.id ? { ...s, x: newX, y: newY } : s));
          setSelectedStall({ ...selectedStall, x: newX, y: newY });
        } else if (isDragging === 'poi' && selectedPOI && floor) {
          const newX = Math.max(0, Math.min(x - dragOffset.x, floor.width - selectedPOI.width));
          const newY = Math.max(0, Math.min(y - dragOffset.y, floor.height - selectedPOI.height));
          setPOIs(prev => prev.map(p => p.id === selectedPOI.id ? { ...p, x: newX, y: newY } : p));
          setSelectedPOI({ ...selectedPOI, x: newX, y: newY });
        }
      }
    } else if (e.touches.length === 2 && initialPinchDist !== null) {
      const dist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      const pinchScale = dist / initialPinchDist;
      setScale(prev => Math.max(0.1, Math.min(5, prev * pinchScale)));
      setInitialPinchDist(dist);
    }
  };

  const handleWheel = (e: WheelEvent) => {
    e.preventDefault();
    const canvas = canvasRef.current;
    if (!canvas) return;

    const zoomSpeed = 0.0015;
    const delta = -e.deltaY * zoomSpeed;
    const newScale = Math.max(0.05, Math.min(5, scale + delta));

    // Zoom towards mouse position
    const rect = canvas.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    // Calculate mouse position relative to map (at current scale)
    const worldX = (mouseX - pan.x) / scale;
    const worldY = (mouseY - pan.y) / scale;

    const newPanX = mouseX - worldX * newScale;
    const newPanY = mouseY - worldY * newScale;

    setScale(newScale);
    setPan({ x: newPanX, y: newPanY });
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const wheelHandler = (e: WheelEvent) => handleWheel(e);
    const touchMoveHandler = (e: TouchEvent) => handleTouchMove(e as any);

    canvas.addEventListener('wheel', wheelHandler, { passive: false });
    canvas.addEventListener('touchmove', touchMoveHandler, { passive: false });

    return () => {
      canvas.removeEventListener('wheel', wheelHandler);
      canvas.removeEventListener('touchmove', touchMoveHandler);
    };
  }, [stalls, pois, isDragging, dragOffset, initialPinchDist, floor, scale, pan]); // Re-attach when state changes to avoid stale closures if not using refs

  const handleCanvasMouseUp = async () => {
    if (isDragging === 'stall' && selectedStall) {
      try {
        await stallAPI.update(selectedStall.id, {
          x: selectedStall.x,
          y: selectedStall.y,
        });
        message.success('Stall position updated');
      } catch (error) {
        message.error('Failed to update stall position');
        fetchData();
      }
    } else if (isDragging === 'poi' && selectedPOI) {
      try {
        await poiAPI.update(selectedPOI.id, {
          x: selectedPOI.x,
          y: selectedPOI.y,
        });
        message.success('POI position updated');
      } catch (error) {
        message.error('Failed to update POI position');
        fetchData();
      }
    }
    setIsDragging(null);
  };

  const handleCreateStall = () => {
    stallForm.resetFields();
    stallForm.setFieldsValue({ width: 4, height: 4, status: 'AVAILABLE', x: 0, y: 0 });
    setStallModalVisible(true);
  };

  const handleCreatePOI = () => {
    poiForm.resetFields();
    poiForm.setFieldsValue({ type: 'OTHER', x: 0, y: 0, width: 2, height: 2 });
    setPOIModalVisible(true);
  };

  const handleStallSubmit = async (values: any) => {
    try {
      await stallAPI.create({ ...values, floorId: parseInt(id!) });
      message.success('Stall created successfully');
      setStallModalVisible(false);
      fetchData();
    } catch (error) {
      message.error('Failed to create stall');
      console.error(error);
    }
  };

  const handlePOISubmit = async (values: any) => {
    try {
      await poiAPI.create({ ...values, floorId: parseInt(id!) });
      message.success('POI created successfully');
      setPOIModalVisible(false);
      fetchData();
    } catch (error) {
      message.error('Failed to create POI');
      console.error(error);
    }
  };

  const handleDeleteStall = async () => {
    if (!selectedStall) return;
    try {
      await stallAPI.delete(selectedStall.id);
      message.success('Stall deleted');
      setSelectedStall(null);
      fetchData();
    } catch (error) {
      message.error('Failed to delete stall');
    }
  };

  const handleDeletePOI = async () => {
    if (!selectedPOI) return;
    try {
      await poiAPI.delete(selectedPOI.id);
      message.success('POI deleted');
      setSelectedPOI(null);
      fetchData();
    } catch (error) {
      message.error('Failed to delete POI');
    }
  };

  if (!floor) {
    return <div>Loading...</div>;
  }

  return (
    <div style={{ maxWidth: 1600, margin: '0 auto' }}>
      <Card
        title={
          <Space>
            <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/floors')}>
              Back
            </Button>
            <span>{floor.name} - Map Editor</span>
            <Tag>{floor.width} × {floor.height}m</Tag>
          </Space>
        }
        extra={
          <Space>
            <Button icon={<PlusOutlined />} onClick={handleCreateStall}>
              Add Stall
            </Button>
            <Button icon={<PlusOutlined />} onClick={handleCreatePOI}>
              Add POI
            </Button>
            {selectedStall && (
              <Button danger onClick={handleDeleteStall}>
                Delete Selected Stall
              </Button>
            )}
            {selectedPOI && (
              <Button danger onClick={handleDeletePOI}>
                Delete Selected POI
              </Button>
            )}
            <Select 
              value={algorithm} 
              onChange={setAlgorithm} 
              style={{ width: 120 }}
              options={[
                { value: 'A_STAR', label: 'A*' },
                { value: 'DIJKSTRA', label: 'Dijkstra' },
                { value: 'BFS', label: 'BFS' },
              ]}
            />
            <Button 
              type={selectionMode === 'START' ? 'primary' : 'default'}
              onClick={() => { setSelectionMode('START'); setStartPoint(null); }}
            >
              Set Start
            </Button>
            <Button 
              type={selectionMode === 'END' ? 'primary' : 'default'}
              onClick={() => { setSelectionMode('END'); setEndPoint(null); }}
            >
              Set End
            </Button>
            <Button onClick={() => { setScale(1); setPan({ x: 0, y: 0 }); }}>
              Reset View
            </Button>
            {(startPoint || endPoint) && (
              <Button onClick={() => { setStartPoint(null); setEndPoint(null); setPath([]); setInstructions([]); }}>
                Clear Path
              </Button>
            )}
          </Space>
        }
      >
        <Row gutter={[24, 24]}>
          <Col xs={24} lg={17} xl={18}>
            <Card bodyStyle={{ padding: 0 }} style={{ overflow: 'hidden' }}>
              <div style={{ 
                overflow: 'hidden', 
                backgroundColor: '#ffffff',
                touchAction: 'none',
                height: '75vh',
                position: 'relative',
                borderRadius: '8px',
                cursor: isDragging === 'map' ? 'grabbing' : isDragging ? 'move' : 'crosshair',
              }}>
                <canvas
                  ref={canvasRef}
                  width={floor.width * GRID_SIZE}
                  height={floor.height * GRID_SIZE}
                  style={{
                    position: 'absolute'
                  }}
                  onMouseDown={handleCanvasMouseDown}
                  onMouseMove={handleCanvasMouseMove}
                  onMouseUp={handleCanvasMouseUp}
                  onMouseLeave={handleCanvasMouseUp}
                  onTouchStart={handleTouchStart}
                  onTouchEnd={handleCanvasMouseUp}
                />
                
                {/* Visual Overlays */}
                <div style={{ 
                  position: 'absolute', 
                  bottom: 20, 
                  left: 20, 
                  background: 'rgba(0,0,0,0.7)', 
                  color: '#fff',
                  padding: '8px 16px', 
                  borderRadius: '20px',
                  fontSize: '12px',
                  backdropFilter: 'blur(4px)'
                }}>
                  Zoom: {(scale * 100).toFixed(0)}% | {floor.name}
                </div>
              </div>
            </Card>
          </Col>

          <Col xs={24} lg={7} xl={6}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <Card title="Chi tiết mục chọn" size="small" extra={selectedStall || selectedPOI ? <Tag color="blue">Active</Tag> : null}>
                {selectedStall ? (
                  <div style={{ fontSize: '13px' }}>
                    <div style={{ marginBottom: 10 }}><Tag color="blue">{selectedStall.status}</Tag> <strong>{selectedStall.code}</strong></div>
                    <p style={{ margin: '4px 0' }}><strong>Tên:</strong> {selectedStall.name}</p>
                    <p style={{ margin: '4px 0' }}><strong>Chủ sở hữu:</strong> {selectedStall.ownerName}</p>
                    <p style={{ margin: '4px 0' }}><strong>Kích thước:</strong> {selectedStall.width}m x {selectedStall.height}m</p>
                    <div style={{ marginTop: 12 }}>
                      <Button size="small" danger icon={<DeleteOutlined />} onClick={handleDeleteStall}>Xóa Sạp</Button>
                    </div>
                  </div>
                ) : selectedPOI ? (
                  <div style={{ fontSize: '13px' }}>
                    <div style={{ marginBottom: 10 }}><Tag color={POI_COLORS[selectedPOI.type]}>{selectedPOI.type}</Tag></div>
                    <p style={{ margin: '4px 0' }}><strong>Tên:</strong> {selectedPOI.name}</p>
                    <p style={{ margin: '4px 0' }}><strong>Vị trí:</strong> {selectedPOI.x}, {selectedPOI.y}</p>
                    <div style={{ marginTop: 12 }}>
                      <Button size="small" danger icon={<DeleteOutlined />} onClick={handleDeletePOI}>Xóa POI</Button>
                    </div>
                  </div>
                ) : (
                  <p style={{ color: '#8c8c8c', fontStyle: 'italic' }}>Chọn một mục trên bản đồ để xem chi tiết</p>
                )}
              </Card>

              {instructions.length > 0 && (
                <Card title="Chỉ dẫn đường đi" size="small" headStyle={{ backgroundColor: '#f6ffed' }} bodyStyle={{ padding: '12px' }}>
                  <div style={{ maxHeight: '350px', overflowY: 'auto', paddingRight: '10px' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      {instructions.map((inst, idx) => (
                        <div key={idx} style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                          <div style={{ 
                            width: 22, 
                            height: 22, 
                            borderRadius: '50%', 
                            backgroundColor: inst.action === 'FINISH' ? '#52c41a' : '#1890ff',
                            color: '#fff',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '11px',
                            fontWeight: 'bold',
                            flexShrink: 0
                          }}>{idx + 1}</div>
                          <span style={{ fontSize: '13px', paddingTop: '2px' }}>{inst.text}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </Card>
              )}

              <Card title="Chú giải" size="small">
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px' }}>
                    <div style={{ width: 14, height: 14, backgroundColor: STALL_COLORS.OCCUPIED, borderRadius: '2px' }} />
                    <span>Đã thuê</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px' }}>
                    <div style={{ width: 14, height: 14, backgroundColor: STALL_COLORS.AVAILABLE, border: '1px solid #d9d9d9', borderRadius: '2px' }} />
                    <span>Trống</span>
                  </div>
                  {Object.entries(POI_COLORS).slice(0, 6).map(([type, color]) => (
                    <div key={type} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px' }}>
                      <div style={{ width: 14, height: 14, backgroundColor: color, borderRadius: '50%' }} />
                      <span>{type}</span>
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          </Col>
        </Row>
      </Card>

      <Modal
        title="New Stall"
        open={stallModalVisible}
        onCancel={() => setStallModalVisible(false)}
        onOk={() => stallForm.submit()}
      >
        <Form form={stallForm} layout="vertical" onFinish={handleStallSubmit}>
          <Form.Item name="code" label="Code" rules={[{ required: true }]}>
            <Input placeholder="e.g. A-01" />
          </Form.Item>
          <Form.Item name="name" label="Name" rules={[{ required: true }]}>
            <Input placeholder="e.g. Food Stall 1" />
          </Form.Item>
          <Form.Item name="ownerName" label="Owner Name" rules={[{ required: true }]}>
            <Input placeholder="e.g. John Doe" />
          </Form.Item>
          <Form.Item name="description" label="Description">
            <Input.TextArea rows={3} />
          </Form.Item>
          <Form.Item name="x" label="X Position" rules={[{ required: true }]}>
            <InputNumber min={0} max={floor.width - 4} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="y" label="Y Position" rules={[{ required: true }]}>
            <InputNumber min={0} max={floor.height - 4} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="width" label="Width" rules={[{ required: true }]}>
            <InputNumber min={1} max={20} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="height" label="Height" rules={[{ required: true }]}>
            <InputNumber min={1} max={20} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="status" label="Status" rules={[{ required: true }]}>
            <Select>
              <Select.Option value="AVAILABLE">Available</Select.Option>
              <Select.Option value="OCCUPIED">Occupied</Select.Option>
              <Select.Option value="MAINTENANCE">Maintenance</Select.Option>
            </Select>
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="New Point of Interest"
        open={poiModalVisible}
        onCancel={() => setPOIModalVisible(false)}
        onOk={() => poiForm.submit()}
      >
        <Form form={poiForm} layout="vertical" onFinish={handlePOISubmit}>
          <Form.Item name="name" label="Name" rules={[{ required: true }]}>
            <Input placeholder="e.g. Main Entrance" />
          </Form.Item>
          <Form.Item name="type" label="Type" rules={[{ required: true }]}>
            <Select>
              <Select.Option value="ENTRANCE">Entrance</Select.Option>
              <Select.Option value="EXIT">Exit</Select.Option>
              <Select.Option value="WC">WC/Toilet</Select.Option>
              <Select.Option value="STAIRS">Stairs</Select.Option>
              <Select.Option value="OTHER">Other</Select.Option>
            </Select>
          </Form.Item>
          <Form.Item name="x" label="X Position" rules={[{ required: true }]}>
            <InputNumber min={0} max={floor.width} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="y" label="Y Position" rules={[{ required: true }]}>
            <InputNumber min={0} max={floor.height} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="width" label="Width" rules={[{ required: true }]}>
            <InputNumber min={1} max={50} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="height" label="Height" rules={[{ required: true }]}>
            <InputNumber min={1} max={50} style={{ width: '100%' }} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}

export default MapEditorPage;
