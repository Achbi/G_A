'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Badge } from '../ui/badge';
import { Eye, EyeOff, Plus, Trash2, RefreshCw, Code, Settings } from 'lucide-react';

interface DataMapping {
  fieldPath: string;
  displayName: string;
  format?: 'currency' | 'percentage' | 'number' | 'text' | 'date';
  transform?: string;
}

interface DataMappingExplorerProps {
  sampleData: any;
  currentMapping: DataMapping[];
  onMappingChange: (mapping: DataMapping[]) => void;
  onTestMapping?: (mapping: DataMapping[]) => void;
}

export function DataMappingExplorer({
  sampleData,
  currentMapping,
  onMappingChange,
  onTestMapping,
}: DataMappingExplorerProps) {
  const [mapping, setMapping] = useState<DataMapping[]>(currentMapping);
  const [showRawData, setShowRawData] = useState(false);
  const [expandedPaths, setExpandedPaths] = useState<Set<string>>(new Set());
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    setMapping(currentMapping);
  }, [currentMapping]);

  // Extract all possible field paths from sample data
  const extractFieldPaths = (obj: any, prefix = ''): string[] => {
    const paths: string[] = [];
    
    if (obj && typeof obj === 'object') {
      Object.keys(obj).forEach(key => {
        const currentPath = prefix ? `${prefix}.${key}` : key;
        paths.push(currentPath);
        
        if (obj[key] && typeof obj[key] === 'object' && !Array.isArray(obj[key])) {
          paths.push(...extractFieldPaths(obj[key], currentPath));
        }
      });
    }
    
    return paths;
  };

  const fieldPaths = extractFieldPaths(sampleData);

  // Filter field paths based on search term
  const filteredFieldPaths = fieldPaths.filter(path =>
    path.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Get value at a specific path
  const getValueAtPath = (obj: any, path: string): any => {
    return path.split('.').reduce((current, key) => {
      return current && current[key] !== undefined ? current[key] : null;
    }, obj);
  };

  // Add new mapping
  const addMapping = () => {
    const newMapping: DataMapping = {
      fieldPath: '',
      displayName: '',
      format: 'text',
    };
    setMapping([...mapping, newMapping]);
  };

  // Update mapping
  const updateMapping = (index: number, updates: Partial<DataMapping>) => {
    const newMapping = [...mapping];
    newMapping[index] = { ...newMapping[index], ...updates };
    setMapping(newMapping);
    onMappingChange(newMapping);
  };

  // Remove mapping
  const removeMapping = (index: number) => {
    const newMapping = mapping.filter((_, i) => i !== index);
    setMapping(newMapping);
    onMappingChange(newMapping);
  };

  // Toggle path expansion
  const togglePath = (path: string) => {
    const newExpanded = new Set(expandedPaths);
    if (newExpanded.has(path)) {
      newExpanded.delete(path);
    } else {
      newExpanded.add(path);
    }
    setExpandedPaths(newExpanded);
  };

  // Preview mapped data
  const previewMappedData = () => {
    if (!sampleData || mapping.length === 0) return null;

    const mappedData = Array.isArray(sampleData) 
      ? sampleData.map(item => mapSingleItem(item, mapping))
      : mapSingleItem(sampleData, mapping);

    return mappedData;
  };

  const mapSingleItem = (item: any, mapping: DataMapping[]): any => {
    const mappedItem: any = {};
    
    mapping.forEach(map => {
      if (map.fieldPath) {
        const value = getValueAtPath(item, map.fieldPath);
        mappedItem[map.displayName || map.fieldPath] = formatValue(value, map.format);
      }
    });
    
    return mappedItem;
  };

  const formatValue = (value: any, format?: string): any => {
    if (value === null || value === undefined) return 'N/A';
    
    switch (format) {
      case 'currency':
        return typeof value === 'number' ? `$${value.toFixed(2)}` : value;
      case 'percentage':
        return typeof value === 'number' ? `${value.toFixed(2)}%` : value;
      case 'number':
        return typeof value === 'number' ? value.toLocaleString() : value;
      case 'date':
        return value instanceof Date ? value.toLocaleDateString() : value;
      default:
        return value;
    }
  };

  const previewData = previewMappedData();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Code className="h-5 w-5" />
          <h3 className="text-lg font-medium">Data Mapping Explorer</h3>
        </div>
        <div className="flex items-center space-x-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowRawData(!showRawData)}
          >
            {showRawData ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            {showRawData ? 'Hide Raw Data' : 'Show Raw Data'}
          </Button>
          {onTestMapping && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => onTestMapping(mapping)}
            >
              <RefreshCw className="h-4 w-4" />
              Test Mapping
            </Button>
          )}
        </div>
      </div>

      {/* Raw Data Viewer */}
      {showRawData && (
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Raw API Response</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="max-h-64 overflow-auto">
              <pre className="text-xs bg-gray-50 p-3 rounded">
                {JSON.stringify(sampleData, null, 2)}
              </pre>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Field Path Explorer */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Available Fields</CardTitle>
          <div className="relative">
            <Input
              placeholder="Search fields..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-8"
            />
            <Code className="absolute left-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="max-h-48 overflow-auto space-y-2">
            {filteredFieldPaths.map((path) => {
              const value = getValueAtPath(sampleData, path);
              const isExpanded = expandedPaths.has(path);
              const hasChildren = value && typeof value === 'object' && !Array.isArray(value);
              
              return (
                <div key={path} className="flex items-center space-x-2">
                  {hasChildren && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => togglePath(path)}
                      className="h-6 w-6 p-0"
                    >
                      {isExpanded ? '▼' : '▶'}
                    </Button>
                  )}
                  <div className="flex-1">
                    <Badge variant="outline" className="font-mono text-xs">
                      {path}
                    </Badge>
                    <span className="ml-2 text-xs text-gray-500">
                      {typeof value === 'object' ? 'Object' : String(value)}
                    </span>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      const newMapping = [...mapping];
                      const existingIndex = newMapping.findIndex(m => m.fieldPath === path);
                      
                      if (existingIndex >= 0) {
                        newMapping[existingIndex].displayName = path.split('.').pop() || path;
                      } else {
                        newMapping.push({
                          fieldPath: path,
                          displayName: path.split('.').pop() || path,
                          format: 'text',
                        });
                      }
                      
                      setMapping(newMapping);
                      onMappingChange(newMapping);
                    }}
                    className="h-6 px-2 text-xs"
                  >
                    <Plus className="h-3 w-3" />
                  </Button>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Current Mappings */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Current Mappings</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {mapping.map((map, index) => (
              <div key={index} className="flex items-center space-x-3 p-3 border rounded-lg">
                <div className="flex-1 space-y-2">
                  <div className="flex items-center space-x-2">
                    <Input
                      placeholder="Field path (e.g., user.profile.name)"
                      value={map.fieldPath}
                      onChange={(e) => updateMapping(index, { fieldPath: e.target.value })}
                      className="flex-1"
                    />
                    <Input
                      placeholder="Display name"
                      value={map.displayName}
                      onChange={(e) => updateMapping(index, { displayName: e.target.value })}
                      className="w-32"
                    />
                    <Select
                      value={map.format || 'text'}
                      onValueChange={(value) => updateMapping(index, { format: value as any })}
                    >
                      <SelectTrigger className="w-24">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="text">Text</SelectItem>
                        <SelectItem value="number">Number</SelectItem>
                        <SelectItem value="currency">Currency</SelectItem>
                        <SelectItem value="percentage">Percentage</SelectItem>
                        <SelectItem value="date">Date</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="text-xs text-gray-500">
                    <span className="font-medium">Preview:</span>{' '}
                    {map.fieldPath ? (
                      <span className="font-mono">
                        {String(getValueAtPath(sampleData, map.fieldPath))}
                      </span>
                    ) : (
                      'No field selected'
                    )}
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => removeMapping(index)}
                  className="text-red-500 hover:text-red-700"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}
            
            <Button
              variant="outline"
              onClick={addMapping}
              className="w-full"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Field Mapping
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Preview */}
      {previewData && (
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Mapped Data Preview</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="max-h-48 overflow-auto">
              <pre className="text-xs bg-gray-50 p-3 rounded">
                {JSON.stringify(previewData, null, 2)}
              </pre>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
